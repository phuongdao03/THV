import hashlib
import secrets
from collections.abc import Callable
from datetime import UTC, datetime, timedelta
from urllib.parse import quote
from uuid import UUID, uuid4

from sqlalchemy import or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.outbox import OutboxEvent
from app.modules.audit.service import AuditService
from app.modules.auth.authorization import AuthorizationPolicy, PolicyRequirement
from app.modules.auth.repositories import OutboxRepository
from app.modules.auth.security import OutboxPayloadCipher, hash_verification_token
from app.modules.auth.session_service import AuthPrincipal
from app.modules.blockchain.models import (
    BlockchainTransaction,
    BlockchainTransactionStatus,
    Certificate,
    CertificateContentDraft,
    CertificateStatus,
    CertificateVersion,
    CertificateVersionStatus,
)
from app.modules.certificates.errors import (
    CertificateConflictError,
    CertificateForbiddenError,
    CertificateGenerationError,
    CertificateNotFoundError,
)
from app.modules.certificates.metadata import (
    CertificateMetadataBuilder,
    CertificateNumberingService,
)
from app.modules.certificates.pdf import CertificatePdfRenderer
from app.modules.certificates.rebrand import REVOCATION_REASON
from app.modules.certificates.repository import (
    AdminCertificateRow,
    CertificateRepository,
    CertificateRow,
)
from app.modules.certificates.storage import CertificateStorage
from app.modules.certificates.types import (
    AdminCertificateView,
    CertificateCorrectionCandidateView,
    CertificateDetailView,
    CertificateView,
)
from app.modules.dossiers.models import Dossier, DossierStatus, DossierVersion
from app.modules.dossiers.repository import DossierRepository
from app.modules.dossiers.workflow import DossierWorkflowService
from app.modules.media.errors import MediaProviderUnavailableError
from app.modules.media.gateway import MediaGateway
from app.modules.media.models import MediaAsset, MediaStatus
from app.modules.public.backfill import PublicWorkDraftBackfill
from app.modules.public.models import (
    PublicationStatus,
    PublicWork,
    PublicWorkVisibility,
)
from app.modules.public.share_service import canonical_public_origin

CERTIFICATE_ISSUED_EVENT = "certificate.issued"
CERTIFICATE_ROLES = frozenset({"USER", "SUPER_ADMIN"})


class CertificateService:
    def __init__(
        self,
        *,
        session: AsyncSession,
        media_gateway: MediaGateway,
        storage: CertificateStorage,
        renderer: CertificatePdfRenderer,
        metadata_builder: CertificateMetadataBuilder,
        numbering: CertificateNumberingService,
        payload_cipher: OutboxPayloadCipher,
        public_base_url: str,
        environment: str,
        delivery_ttl_seconds: int,
        validity_days: int,
        proof_registry: tuple[str, int, str] | None = None,
        enqueue_issue: Callable[[UUID], None] | None = None,
        clock: Callable[[], datetime] | None = None,
        uuid_factory: Callable[[], UUID] | None = None,
        token_factory: Callable[[], str] | None = None,
    ) -> None:
        self._session = session
        self._media_gateway = media_gateway
        self._storage = storage
        self._renderer = renderer
        self._metadata_builder = metadata_builder
        self._numbering = numbering
        self._payload_cipher = payload_cipher
        self._public_base_url = canonical_public_origin(
            public_base_url,
            allow_local_http=environment == "local",
        )
        self._environment = environment
        self._delivery_ttl_seconds = delivery_ttl_seconds
        self._validity_days = validity_days
        self._proof_registry = proof_registry
        self._enqueue_issue = enqueue_issue
        self._clock = clock or (lambda: datetime.now(UTC))
        self._uuid_factory = uuid_factory or uuid4
        self._token_factory = token_factory or (lambda: secrets.token_urlsafe(32))
        self._certificates = CertificateRepository(session)
        self._audit_service = AuditService(session)
        self._dossiers = DossierRepository(session)
        self._workflow = DossierWorkflowService(self._dossiers)
        self._outbox = OutboxRepository(session)

    async def list(
        self,
        principal: AuthPrincipal,
        *,
        dossier_id: UUID | None = None,
        page: int,
        page_size: int,
    ) -> tuple[tuple[CertificateView, ...], int]:
        self._require_role(principal)
        async with self._session.begin():
            rows, total = await self._certificates.list_accessible(
                principal.user_id,
                dossier_id=dossier_id,
                offset=(page - 1) * page_size,
                limit=page_size,
            )
            return tuple(self._view(row) for row in rows), total

    async def get(
        self,
        principal: AuthPrincipal,
        certificate_id: UUID,
    ) -> CertificateDetailView:
        self._require_role(principal)
        async with self._session.begin():
            row = await self._certificates.get(certificate_id)
            if row is None:
                raise CertificateNotFoundError()
            if not await self._certificates.can_access(
                certificate_id,
                principal.user_id,
            ):
                raise CertificateForbiddenError()
            certificate, version, *_ = row
            return CertificateDetailView(
                certificate=self._view(row),
                metadata=dict(version.metadata_json),
                metadata_hash=version.metadata_hash,
                qr_payload=version.qr_payload or certificate.qr_payload,
            )

    async def download_pdf(
        self, principal: AuthPrincipal, certificate_id: UUID
    ) -> tuple[bytes, str]:
        """Return a checked PDF only to a user who can access its certificate."""
        self._require_role(principal)
        async with self._session.begin():
            row = await self._certificates.get(certificate_id)
            if row is None:
                raise CertificateNotFoundError()
            if not await self._certificates.can_access(
                certificate_id, principal.user_id
            ):
                raise CertificateForbiddenError()
            certificate, _, *_ = row
            if certificate.pdf_media_id is None:
                raise CertificateConflictError("Bằng xác lập chưa sẵn sàng để tải.")
            media = await self._session.get(MediaAsset, certificate.pdf_media_id)
            public_id, resource_type, byte_count, digest = self._pdf_asset(media)
            filename = f"{certificate.certificate_number}.pdf"
        content = await self._fetch_pdf(public_id, resource_type, byte_count, digest)
        return content, filename

    async def download_version_pdf(
        self,
        principal: AuthPrincipal,
        certificate_id: UUID,
        version_no: int,
    ) -> tuple[bytes, str]:
        self._require_role(principal)
        async with self._session.begin():
            row = await self._certificates.get(certificate_id)
            if row is None:
                raise CertificateNotFoundError()
            if not await self._certificates.can_access(
                certificate_id, principal.user_id
            ):
                raise CertificateForbiddenError()
            certificate = row[0]
            version = await self._session.scalar(
                select(CertificateVersion).where(
                    CertificateVersion.certificate_id == certificate_id,
                    CertificateVersion.version_no == version_no,
                )
            )
            if version is None:
                raise CertificateNotFoundError()
            if version.pdf_media_id is None:
                raise CertificateConflictError("Phiên bản PDF chưa sẵn sàng để tải.")
            media = await self._session.get(MediaAsset, version.pdf_media_id)
            public_id, resource_type, byte_count, digest = self._pdf_asset(media)
            filename = f"{certificate.certificate_number}-v{version_no}.pdf"
        content = await self._fetch_pdf(public_id, resource_type, byte_count, digest)
        return content, filename

    @staticmethod
    def _pdf_asset(media: MediaAsset | None) -> tuple[str, str, int, str]:
        if (
            media is None
            or media.status is not MediaStatus.ACTIVE
            or media.mime_type != "application/pdf"
            or media.sha256 is None
            or media.bytes <= 0
        ):
            raise CertificateConflictError("Bằng xác lập chưa sẵn sàng để tải.")
        return (
            media.cloudinary_public_id,
            media.resource_type,
            media.bytes,
            media.sha256,
        )

    async def _fetch_pdf(
        self, public_id: str, resource_type: str, byte_count: int, digest: str
    ) -> bytes:
        try:
            content = await self._media_gateway.download_asset(
                public_id=public_id,
                resource_type=resource_type,
                file_format="pdf",
                max_bytes=byte_count,
            )
        except MediaProviderUnavailableError:
            if resource_type != "raw" or public_id.endswith(".pdf"):
                raise
            # Older PDF rows stored the requested ID instead of Cloudinary's
            # actual raw asset ID, which may have gained the .pdf extension.
            content = await self._media_gateway.download_asset(
                public_id=f"{public_id}.pdf",
                resource_type=resource_type,
                file_format="pdf",
                max_bytes=byte_count,
            )
        if len(content) != byte_count or hashlib.sha256(content).hexdigest() != digest:
            raise CertificateGenerationError("Certificate PDF integrity check failed.")
        return content

    async def list_admin(
        self,
        principal: AuthPrincipal,
        *,
        search: str | None,
        status: str | None,
        publication_status: PublicationStatus | None,
        page: int,
        page_size: int,
    ) -> tuple[tuple[AdminCertificateView, ...], int]:
        AuthorizationPolicy.require_capability(
            principal,
            PolicyRequirement(
                permission="public_content.manage",
                compatible_roles=frozenset({"SUPER_ADMIN"}),
            ),
            CertificateForbiddenError,
        )
        async with self._session.begin():
            rows, total = await self._certificates.list_admin(
                search=search,
                status=status,
                publication_status=publication_status,
                offset=(page - 1) * page_size,
                limit=page_size,
            )
            return tuple(self._admin_view(row) for row in rows), total

    async def list_correction_candidates(
        self,
        principal: AuthPrincipal,
        *,
        search: str | None,
        page: int,
        page_size: int,
    ) -> tuple[tuple[CertificateCorrectionCandidateView, ...], int]:
        AuthorizationPolicy.require_capability(
            principal,
            PolicyRequirement(
                permission="certificate_content.edit",
                compatible_roles=frozenset({"DATA_MANAGER"}),
            ),
            CertificateForbiddenError,
        )
        async with self._session.begin():
            rows, total = await self._certificates.list_admin(
                search=search,
                status=CertificateStatus.ACTIVE.value,
                publication_status=None,
                offset=(page - 1) * page_size,
                limit=page_size,
            )
            return tuple(self._correction_candidate(row) for row in rows), total

    async def process_issuance(self, dossier_id: UUID) -> CertificateView | None:
        async with self._session.begin():
            dossier = await self._dossiers.get_by_id(dossier_id, for_update=True)
            if dossier is None:
                raise CertificateNotFoundError()
            certificate = await self._certificates.get_by_dossier(
                dossier_id,
                for_update=True,
            )
            status = dossier.status
            actor_user_id = dossier.owner_user_id
        if certificate is None and status is DossierStatus.PAID:
            async with self._session.begin():
                draft = await self._session.get(CertificateContentDraft, dossier_id)
                if draft is not None and draft.confirmed_at is None:
                    return None
                if await self._confirmed_dossier_proof(dossier) is None:
                    return None
            certificate = await self._prepare_certificate(dossier_id)
        if status is DossierStatus.PAID:
            if certificate is None:
                return None
            async with self._session.begin():
                dossier = await self._dossiers.get_by_id(dossier_id, for_update=True)
                if dossier is None:
                    raise CertificateNotFoundError()
                proof_transaction = await self._confirmed_dossier_proof(dossier)
                if proof_transaction is None:
                    return None
                certificate_version = await self._session.scalar(
                    select(CertificateVersion).where(
                        CertificateVersion.certificate_id == certificate.id,
                        CertificateVersion.version_no == certificate.current_version_no,
                    )
                )
                if certificate_version is None:
                    raise CertificateConflictError(
                        "Certificate version context is unavailable."
                    )
                certificate_version.blockchain_transaction_id = proof_transaction.id
                self._workflow.transition(
                    dossier,
                    target=DossierStatus.ANCHORED,
                    actor_user_id=actor_user_id,
                    allowed_sources={DossierStatus.PAID},
                    reason_code="THV_PROOF_CONFIRMED",
                )
                status = DossierStatus.ANCHORED
        if status is DossierStatus.ANCHOR_PENDING:
            return None
        if certificate is None:
            raise CertificateConflictError(
                "Certificate issuance context is unavailable."
            )
        if status is DossierStatus.CERTIFICATE_ISSUED:
            await PublicWorkDraftBackfill(self._session).ensure_draft(
                dossier.id,
                certificate_id=certificate.id,
            )
            row = await self._required_row(certificate.id)
            return self._view(row)
        if status is not DossierStatus.ANCHORED:
            raise CertificateConflictError(
                "Dossier is not ready for certificate issuance."
            )
        return await self._render_and_finalize(certificate.id)

    async def _confirmed_dossier_proof(
        self, dossier: Dossier, *, transaction_id: UUID | None = None
    ) -> BlockchainTransaction | None:
        query = (
            select(BlockchainTransaction)
            .join(
                DossierVersion,
                DossierVersion.id == BlockchainTransaction.dossier_version_id,
            )
            .where(
                BlockchainTransaction.dossier_id == dossier.id,
                DossierVersion.dossier_id == dossier.id,
                DossierVersion.version_no == dossier.current_version_no,
                BlockchainTransaction.payload_hash == DossierVersion.canonical_hash,
                BlockchainTransaction.method == "recordProof",
                BlockchainTransaction.status == BlockchainTransactionStatus.CONFIRMED,
                BlockchainTransaction.tx_hash.is_not(None),
            )
            .order_by(BlockchainTransaction.confirmed_at.desc())
            .limit(1)
        )
        if self._proof_registry is not None:
            network, chain_id, address = self._proof_registry
            query = query.where(
                BlockchainTransaction.network == network,
                BlockchainTransaction.chain_id == chain_id,
                BlockchainTransaction.contract_address == address.lower(),
            )
        if transaction_id is not None:
            query = query.where(BlockchainTransaction.id == transaction_id)
        return (await self._session.scalars(query)).first()

    async def render_version(self, certificate_version_id: UUID) -> None:
        """Render the confirmed current version without changing anchored metadata."""
        async with self._session.begin():
            version = await self._certificates.get_version(certificate_version_id)
            if version is None:
                raise CertificateNotFoundError()
            certificate = await self._session.get(Certificate, version.certificate_id)
            if certificate is None:
                raise CertificateNotFoundError()
            dossier = await self._dossiers.get_by_id(certificate.dossier_id)
            transaction = (
                await self._session.get(
                    BlockchainTransaction,
                    version.blockchain_transaction_id,
                )
                if version.blockchain_transaction_id is not None
                else None
            )
            if dossier is None:
                raise CertificateNotFoundError()
            is_reissue = (
                certificate.certificate_number.startswith("THV-")
                and version.status is CertificateVersionStatus.ANCHOR_PENDING
                and version.change_reason == REVOCATION_REASON
            )
            if (
                (
                    version.status is not CertificateVersionStatus.ACTIVE
                    and not is_reissue
                )
                or certificate.current_version_no != version.version_no
                or transaction is None
                or transaction.status is not BlockchainTransactionStatus.CONFIRMED
                or transaction.tx_hash is None
                or (is_reissue and transaction.method != "recordProof")
            ):
                raise CertificateConflictError(
                    "Certificate version is not ready for rendition."
                )
            if version.pdf_media_id is not None:
                return
            display_metadata = {
                **version.metadata_json,
                "blockchain": {
                    "network": transaction.network,
                    "contractAddress": transaction.contract_address,
                    "transactionHash": transaction.tx_hash,
                },
            }
            verification_url = version.qr_payload or certificate.qr_payload
            version_no = version.version_no
            certificate_number = certificate.certificate_number
            owner_user_id = dossier.owner_user_id
            certificate_id = certificate.id
        try:
            rendered = self._renderer.render(
                metadata=display_metadata,
                verification_url=verification_url,
            )
            stored = await self._storage.upload_pdf(
                public_id=(
                    f"ip-certificate/{self._environment}/certificates/"
                    f"{certificate_id}/v{version_no}"
                ),
                content=rendered.content,
            )
        except Exception as exc:
            raise CertificateGenerationError(
                "Certificate PDF generation failed."
            ) from exc
        async with self._session.begin():
            locked_version = await self._certificates.get_version(
                certificate_version_id,
                for_update=True,
            )
            locked_certificate = await self._session.get(
                Certificate,
                certificate_id,
                with_for_update=True,
            )
            if locked_version is None or locked_certificate is None:
                raise CertificateNotFoundError()
            if locked_version.pdf_media_id is not None:
                return
            if (
                locked_version.status is not CertificateVersionStatus.ACTIVE
                and not is_reissue
            ) or locked_certificate.current_version_no != locked_version.version_no:
                raise CertificateConflictError(
                    "Certificate version changed before rendition completed."
                )
            if is_reissue and (
                locked_version.status is not CertificateVersionStatus.ANCHOR_PENDING
                or locked_version.change_reason != REVOCATION_REASON
                or locked_certificate.status is not CertificateStatus.ACTIVE
            ):
                raise CertificateConflictError(
                    "THV replacement changed before rendition completed."
                )
            media = MediaAsset(
                id=self._uuid_factory(),
                owner_user_id=owner_user_id,
                cloudinary_public_id=stored.public_id,
                cloudinary_version=stored.version,
                resource_type="raw",
                access_mode="authenticated",
                original_filename=f"{certificate_number}-v{version_no}.pdf",
                mime_type="application/pdf",
                bytes=stored.bytes,
                sha256=stored.sha256,
                status=MediaStatus.ACTIVE,
            )
            self._session.add(media)
            # Persist the referenced row before assigning raw foreign-key IDs.
            # Otherwise SQLAlchemy may emit certificate UPDATEs before the media
            # INSERT because these models do not expose ORM relationships.
            await self._session.flush()
            locked_version.pdf_media_id = media.id
            locked_certificate.pdf_media_id = media.id
            if is_reissue:
                legacy_rows = tuple(
                    await self._session.scalars(
                        select(Certificate)
                        .where(
                            Certificate.dossier_id == locked_certificate.dossier_id,
                            Certificate.status == CertificateStatus.ACTIVE,
                            or_(
                                Certificate.certificate_number.startswith("CNS-"),
                                Certificate.certificate_number.startswith("TMI-"),
                            ),
                        )
                        .with_for_update()
                    )
                )
                if not legacy_rows:
                    raise CertificateConflictError(
                        "Legacy certificate is unavailable for THV cutover."
                    )
                revoked_at = self._clock()
                for legacy in legacy_rows:
                    legacy_version = await self._session.scalar(
                        select(CertificateVersion)
                        .where(
                            CertificateVersion.certificate_id == legacy.id,
                            CertificateVersion.version_no == legacy.current_version_no,
                        )
                        .with_for_update()
                    )
                    if (
                        legacy_version is None
                        or legacy_version.status is not CertificateVersionStatus.ACTIVE
                    ):
                        raise CertificateConflictError(
                            "Legacy certificate version changed before THV cutover."
                        )
                    legacy.status = CertificateStatus.REVOKED
                    legacy.revoked_at = revoked_at
                    legacy.revocation_reason_hash = hashlib.sha256(
                        REVOCATION_REASON.encode("utf-8")
                    ).hexdigest()
                    legacy_version.status = CertificateVersionStatus.REVOKED
                    legacy_version.revoked_at = revoked_at
                locked_version.status = CertificateVersionStatus.ACTIVE
                await self._session.execute(
                    update(PublicWork)
                    .where(PublicWork.dossier_id == locked_certificate.dossier_id)
                    .values(certificate_id=locked_certificate.id)
                )
            self._audit(
                "certificate.version.rendered",
                certificate_version_id,
                actor_service="certificate-issuance-worker",
                resource_type="certificate_version",
                pdf_ready=True,
            )
            await self._session.flush()

    async def _prepare_certificate(self, dossier_id: UUID) -> Certificate:
        issued_at = self._clock()
        certificate_id = self._uuid_factory()
        token = self._token_factory()
        async with self._session.begin():
            replay = await self._certificates.get_by_dossier(
                dossier_id,
                for_update=True,
            )
            if replay is not None:
                return replay
            dossier = await self._dossiers.get_by_id(dossier_id, for_update=True)
            if (
                dossier is None
                or dossier.is_test
                or dossier.status is not DossierStatus.PAID
            ):
                raise CertificateConflictError(
                    "Only a paid non-TEST dossier can prepare a certificate."
                )
            # The dossier row is the issuance mutex. Recheck after acquiring it
            # so two workers cannot create two certificates for one dossier.
            replay = await self._certificates.get_by_dossier(
                dossier_id,
                for_update=True,
            )
            if replay is not None:
                return replay
            version = await self._session.scalar(
                select(DossierVersion).where(
                    DossierVersion.dossier_id == dossier.id,
                    DossierVersion.version_no == dossier.current_version_no,
                )
            )
            if version is None:
                raise CertificateConflictError(
                    "Approved dossier version is unavailable."
                )
            content_draft = await self._session.get(CertificateContentDraft, dossier_id)
            if content_draft is not None and content_draft.confirmed_at is None:
                raise CertificateConflictError(
                    "Certificate content has not been confirmed."
                )
            number = self._numbering.generate(certificate_id, issued_at)
            expires_at = issued_at + timedelta(days=self._validity_days)
            qr_payload = f"{self._public_base_url}/verify/{quote(token, safe='-._~')}"
            metadata, metadata_hash = self._metadata_builder.build(
                certificate_number=number,
                certificate_version=1,
                dossier_version=version.version_no,
                snapshot=version.snapshot_json,
                issued_at=issued_at,
                expires_at=expires_at,
                content=content_draft.content_json
                if content_draft is not None
                else None,
            )
            certificate = Certificate(
                id=certificate_id,
                certificate_number=number,
                dossier_id=dossier.id,
                current_version_no=1,
                status=CertificateStatus.ACTIVE,
                issued_at=issued_at,
                expires_at=expires_at,
                public_token_hash=hash_verification_token(token),
                qr_payload=qr_payload,
            )
            self._certificates.add(certificate)
            self._certificates.add_version(
                CertificateVersion(
                    certificate_id=certificate.id,
                    version_no=1,
                    dossier_version_id=version.id,
                    metadata_json=metadata,
                    metadata_hash=metadata_hash,
                    public_token_hash=certificate.public_token_hash,
                    qr_payload=certificate.qr_payload,
                    status=CertificateVersionStatus.ACTIVE,
                )
            )
            self._audit(
                "certificate.prepared",
                certificate.id,
                actor_service="certificate-issuance-worker",
                status=certificate.status,
                pdf_ready=False,
            )
            await self._session.flush()
            return certificate

    async def _render_and_finalize(
        self,
        certificate_id: UUID,
    ) -> CertificateView:
        row = await self._required_row(certificate_id)
        certificate, version, dossier, _, transaction = row
        if (
            transaction is None
            or transaction.status is not BlockchainTransactionStatus.CONFIRMED
            or transaction.tx_hash is None
        ):
            raise CertificateConflictError("Blockchain anchor is not confirmed.")
        if transaction.method == "recordProof" and version.version_no == 1:
            async with self._session.begin():
                proof = await self._confirmed_dossier_proof(
                    dossier, transaction_id=transaction.id
                )
            if proof is None:
                raise CertificateConflictError(
                    "Blockchain proof does not match the current dossier and registry."
                )
        stored = None
        if certificate.pdf_media_id is None:
            display_metadata = {
                **version.metadata_json,
                "blockchain": {
                    "network": transaction.network,
                    "contractAddress": transaction.contract_address,
                    "transactionHash": transaction.tx_hash,
                },
            }
            try:
                rendered = self._renderer.render(
                    metadata=display_metadata,
                    verification_url=version.qr_payload or certificate.qr_payload,
                )
                stored = await self._storage.upload_pdf(
                    public_id=(
                        f"ip-certificate/{self._environment}/certificates/"
                        f"{certificate.id}/v{certificate.current_version_no}"
                    ),
                    content=rendered.content,
                )
            except Exception as exc:
                raise CertificateGenerationError(
                    "Certificate PDF generation failed."
                ) from exc
        async with self._session.begin():
            locked = await self._certificates.get_by_dossier(
                dossier.id,
                for_update=True,
            )
            if locked is None:
                raise CertificateNotFoundError()
            if locked.pdf_media_id is None:
                if stored is None:
                    raise CertificateGenerationError(
                        "Certificate PDF upload result is unavailable."
                    )
                media = MediaAsset(
                    id=self._uuid_factory(),
                    owner_user_id=dossier.owner_user_id,
                    cloudinary_public_id=stored.public_id,
                    cloudinary_version=stored.version,
                    resource_type="raw",
                    access_mode="authenticated",
                    original_filename=f"{certificate.certificate_number}.pdf",
                    mime_type="application/pdf",
                    bytes=stored.bytes,
                    sha256=stored.sha256,
                    status=MediaStatus.ACTIVE,
                )
                self._session.add(media)
                # Persist the referenced row before assigning raw foreign-key IDs.
                # A following repository query triggers autoflush, and PostgreSQL
                # rejects the certificate UPDATE if this INSERT has not run yet.
                await self._session.flush()
                locked.pdf_media_id = media.id
                version.pdf_media_id = media.id
            elif version.pdf_media_id is None:
                version.pdf_media_id = locked.pdf_media_id
            active_dossier = await self._dossiers.get_by_id(
                dossier.id,
                for_update=True,
            )
            transitioned = False
            if (
                active_dossier is not None
                and active_dossier.status is DossierStatus.ANCHORED
            ):
                self._workflow.transition(
                    active_dossier,
                    target=DossierStatus.CERTIFICATE_ISSUED,
                    actor_user_id=active_dossier.owner_user_id,
                    allowed_sources={DossierStatus.ANCHORED},
                    reason_code="CERTIFICATE_ISSUED",
                )
                transitioned = True
            await PublicWorkDraftBackfill(self._session).ensure_draft(
                dossier.id,
                certificate_id=locked.id,
            )
            if transitioned:
                self._add_issued_event(locked, dossier.owner_user_id)
                self._audit(
                    "certificate.issued",
                    locked.id,
                    actor_service="certificate-issuance-worker",
                    status=locked.status,
                    pdf_ready=True,
                )
            await self._session.flush()
        final_row = await self._required_row(certificate_id)
        return self._view(final_row)

    async def _required_row(self, certificate_id: UUID) -> CertificateRow:
        async with self._session.begin():
            row = await self._certificates.get(certificate_id)
            if row is None:
                raise CertificateNotFoundError()
            return row

    def _add_issued_event(self, certificate: Certificate, user_id: UUID) -> None:
        encrypted = self._payload_cipher.encrypt(
            {
                "certificate_id": str(certificate.id),
                "certificate_number": certificate.certificate_number,
                "recipient_user_id": str(user_id),
            },
            event_type=CERTIFICATE_ISSUED_EVENT,
            aggregate_id=certificate.id,
        )
        self._outbox.add(
            OutboxEvent(
                event_type=CERTIFICATE_ISSUED_EVENT,
                aggregate_type="certificate",
                aggregate_id=certificate.id,
                payload_ciphertext=encrypted.ciphertext,
                payload_nonce=encrypted.nonce,
                key_id=encrypted.key_id,
                occurred_at=self._clock(),
            )
        )

    @staticmethod
    def _view(row: CertificateRow) -> CertificateView:
        certificate, _, dossier, category, transaction = row
        return CertificateView(
            id=certificate.id,
            certificate_number=certificate.certificate_number,
            dossier_id=dossier.id,
            dossier_code=dossier.code,
            asset_title=dossier.title,
            category_name=category.name,
            current_version_no=certificate.current_version_no,
            status=certificate.status,
            issued_at=certificate.issued_at,
            expires_at=certificate.expires_at,
            pdf_ready=certificate.pdf_media_id is not None,
            network=transaction.network if transaction is not None else None,
            contract_address=(
                transaction.contract_address if transaction is not None else None
            ),
            transaction_hash=(transaction.tx_hash if transaction is not None else None),
            blockchain_status=(transaction.status if transaction is not None else None),
            confirmations=(transaction.confirmations if transaction is not None else 0),
        )

    @staticmethod
    def _admin_view(row: AdminCertificateRow) -> AdminCertificateView:
        certificate, version, dossier, category, transaction, public_work = row
        base: CertificateRow = (certificate, version, dossier, category, transaction)
        discoverable = bool(
            public_work
            and public_work.publication_status is PublicationStatus.PUBLISHED
            and public_work.visibility is PublicWorkVisibility.PUBLIC
            and public_work.show_certificate
            and certificate.status is CertificateStatus.ACTIVE
        )
        return AdminCertificateView(
            certificate=CertificateService._view(base),
            public_work_id=public_work.id if public_work else None,
            public_slug=public_work.slug if public_work else None,
            publication_status=public_work.publication_status if public_work else None,
            visibility=public_work.visibility if public_work else None,
            is_discoverable=discoverable,
            show_certificate=public_work.show_certificate if public_work else False,
            public_work_version=public_work.version if public_work else None,
        )

    @staticmethod
    def _correction_candidate(
        row: AdminCertificateRow,
    ) -> CertificateCorrectionCandidateView:
        certificate, _version, dossier, _category, transaction, _public_work = row
        return CertificateCorrectionCandidateView(
            id=certificate.id,
            certificate_number=certificate.certificate_number,
            dossier_code=dossier.code,
            asset_title=dossier.title,
            current_version_no=certificate.current_version_no,
            blockchain_status=transaction.status if transaction is not None else None,
            has_transaction_hash=bool(transaction and transaction.tx_hash),
        )

    @staticmethod
    def _require_role(principal: AuthPrincipal) -> None:
        if AuthorizationPolicy.allows_capability(
            principal,
            PolicyRequirement(
                permission="certificate_content.edit",
                compatible_roles=frozenset({"DATA_MANAGER"}),
                allow_super_admin=False,
            ),
        ):
            return
        AuthorizationPolicy.require_capability(
            principal,
            PolicyRequirement(
                permission="certificate.read", compatible_roles=CERTIFICATE_ROLES
            ),
            CertificateForbiddenError,
        )

    def _audit(
        self,
        action: str,
        resource_id: UUID,
        *,
        actor_user_id: UUID | None = None,
        actor_service: str | None = None,
        resource_type: str = "certificate",
        status: CertificateStatus | None = None,
        pdf_ready: bool | None = None,
    ) -> None:
        after: dict[str, object] = {}
        if status is not None:
            after["status"] = status.value
        if pdf_ready is not None:
            after["pdf_ready"] = pdf_ready
        self._audit_service.record(
            actor_user_id=actor_user_id,
            actor_service=actor_service,
            action=action,
            resource_type=resource_type,
            resource_id=str(resource_id),
            after=after or None,
        )
