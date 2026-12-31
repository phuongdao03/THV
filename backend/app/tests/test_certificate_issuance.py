import asyncio
from collections.abc import Callable
from datetime import UTC, datetime
from typing import cast
from uuid import UUID, uuid4

import pytest
from sqlalchemy import delete, select
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.db.base import Base
from app.modules.audit.models import AuditLog
from app.modules.auth.models import User, UserStatus
from app.modules.auth.security import OutboxPayloadCipher
from app.modules.auth.session_service import AuthPrincipal
from app.modules.blockchain.models import (
    BlockchainTransaction,
    BlockchainTransactionStatus,
    Certificate,
    CertificateContentDraft,
    CertificateStatus,
    CertificateVersion,
)
from app.modules.certificates.content_service import CertificateContentService
from app.modules.certificates.errors import (
    CertificateConflictError,
    CertificateGenerationError,
)
from app.modules.certificates.metadata import (
    CertificateMetadataBuilder,
    CertificateNumberingService,
)
from app.modules.certificates.pdf import CertificatePdfRenderer, RenderedCertificate
from app.modules.certificates.schemas import CertificateContentRequest
from app.modules.certificates.service import CertificateService
from app.modules.certificates.storage import CertificateStorage, StoredCertificate
from app.modules.dossiers.models import (
    Category,
    Dossier,
    DossierStatus,
    DossierVersion,
)
from app.modules.media.gateway import MediaGateway
from app.modules.media.models import MediaAsset  # noqa: F401
from app.modules.public.catalog_repository import PublicWorkRepository
from app.modules.public.models import (
    PublicationStatus,
    PublicWork,
    PublicWorkVisibility,
)
from app.modules.public.share_service import PublicShareConfigurationError
from app.workers.certificate_tasks import _publication_recovery_candidate_ids

NOW = datetime(2026, 7, 31, 10, 0, tzinfo=UTC)


class FailingRenderer:
    def render(self, *, metadata: object, verification_url: str) -> None:
        del metadata, verification_url
        raise OSError("render failed")


class SuccessfulRenderer:
    def render(
        self,
        *,
        metadata: object,
        verification_url: str,
    ) -> RenderedCertificate:
        assert metadata
        assert verification_url.startswith("https://")
        return RenderedCertificate(
            content=b"%PDF-version",
            qr_png=b"png",
            sha256="66" * 32,
            template_version="test-v1",
            generator_version="test",
        )


class SuccessfulStorage:
    async def upload_pdf(
        self,
        *,
        public_id: str,
        content: bytes,
    ) -> StoredCertificate:
        assert public_id.endswith("/v1")
        assert content == b"%PDF-version"
        return StoredCertificate(
            public_id=public_id,
            version=1,
            bytes=len(content),
            sha256="77" * 32,
        )


async def _issuance_service(
    status: DossierStatus,
    *,
    existing_certificate: bool = True,
    is_test: bool = False,
    enforce_foreign_keys: bool = False,
    token_factory: Callable[[], str] | None = None,
    public_base_url: str = "https://cns.example",
) -> tuple[CertificateService, AsyncEngine, UUID]:
    engine = create_async_engine("sqlite+aiosqlite://")
    sessions = async_sessionmaker(engine, expire_on_commit=False)
    async with engine.begin() as connection:
        if enforce_foreign_keys:
            await connection.exec_driver_sql("PRAGMA foreign_keys=ON")
        await connection.run_sync(Base.metadata.create_all)
    user = User(
        id=uuid4(),
        email=f"{uuid4().hex}@cnsgroup.vn",
        password_hash="unused",
        status=UserStatus.ACTIVE,
    )
    category = Category(id=uuid4(), code="CERT", name="Certificate")
    dossier = Dossier(
        id=uuid4(),
        code=f"DOS-{uuid4().hex[:12]}",
        owner_user_id=user.id,
        category_id=category.id,
        title="Issued asset",
        slug="issued-asset",
        summary="Public description approved with the dossier.",
        current_version_no=1,
        is_test=is_test,
    )
    dossier._set_status_from_workflow(status)
    dossier_version = DossierVersion(
        id=uuid4(),
        dossier_id=dossier.id,
        version_no=1,
        snapshot_json={"dossier": {"title": dossier.title}},
        canonical_hash="11" * 32,
        submitted_by=user.id,
    )
    certificate = Certificate(
        id=uuid4(),
        certificate_number=f"CNS-2026-{uuid4().hex[:12].upper()}",
        dossier_id=dossier.id,
        current_version_no=1,
        status=CertificateStatus.ACTIVE,
        issued_at=NOW,
        public_token_hash="22" * 32,
        qr_payload="https://cns.example/kiem-tra/token",
    )
    transaction = BlockchainTransaction(
        id=uuid4(),
        dossier_id=dossier.id,
        dossier_version_id=dossier_version.id,
        certificate_id=certificate.id,
        network="local",
        chain_id=31_337,
        contract_address="0x" + "12" * 20,
        method="issueCertificate",
        payload_hash="33" * 32,
        tx_hash="0x" + "44" * 32,
        status=BlockchainTransactionStatus.CONFIRMED,
        confirmations=1,
        confirmed_at=NOW,
    )
    version = CertificateVersion(
        id=uuid4(),
        certificate_id=certificate.id,
        version_no=1,
        dossier_version_id=dossier_version.id,
        metadata_json={"certificateNumber": certificate.certificate_number},
        metadata_hash="55" * 32,
        blockchain_transaction_id=transaction.id,
    )
    fixtures: list[object] = [user, category, dossier, dossier_version]
    if existing_certificate:
        fixtures.extend([certificate, transaction, version])
    async with sessions() as session:
        if enforce_foreign_keys:
            fixture_groups: list[tuple[object, ...]] = [
                (user, category),
                (dossier,),
                (dossier_version,),
            ]
            if existing_certificate:
                fixture_groups.extend(((certificate,), (transaction,), (version,)))
            for fixture_group in fixture_groups:
                session.add_all(fixture_group)
                await session.flush()
        else:
            session.add_all(fixtures)
        await session.commit()
    service = CertificateService(
        session=sessions(),
        media_gateway=cast(MediaGateway, object()),
        storage=cast(CertificateStorage, object()),
        renderer=cast(CertificatePdfRenderer, FailingRenderer()),
        metadata_builder=CertificateMetadataBuilder(),
        numbering=CertificateNumberingService(),
        payload_cipher=OutboxPayloadCipher(
            key=bytes(range(32)),
            key_id="certificate-test-v1",
        ),
        public_base_url=public_base_url,
        environment="test",
        delivery_ttl_seconds=300,
        validity_days=365,
        clock=lambda: NOW,
        token_factory=token_factory,
    )
    return service, engine, dossier.id


def test_test_dossier_cannot_prepare_real_certificate() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.PAID,
            existing_certificate=False,
            is_test=True,
        )
        with pytest.raises(CertificateConflictError, match="non-TEST"):
            await service._prepare_certificate(dossier_id)  # noqa: SLF001
        async with service._session.begin():  # noqa: SLF001
            assert await service._certificates.get_by_dossier(dossier_id) is None  # noqa: SLF001
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_prepare_certificate_uses_the_canonical_public_verify_route() -> None:
    async def scenario() -> None:
        token = "a" * 43
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.PAID,
            existing_certificate=False,
            token_factory=lambda: token,
        )

        certificate = await service._prepare_certificate(dossier_id)  # noqa: SLF001

        assert certificate.qr_payload == f"https://cns.example/verify/{token}"
        versions = await service._certificates.list_versions(certificate.id)  # noqa: SLF001
        assert len(versions) == 1
        assert versions[0].qr_payload == certificate.qr_payload
        assert versions[0].public_token_hash == certificate.public_token_hash
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_content_draft_blocks_issuance_until_admin_confirms() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.PAID, existing_certificate=False
        )
        async with service._session.begin():  # noqa: SLF001
            dossier = await service._session.get(Dossier, dossier_id)  # noqa: SLF001
            assert dossier is not None
            service._session.add(  # noqa: SLF001
                CertificateContentDraft(
                    dossier_id=dossier_id,
                    content_json={
                        "title": "Original title",
                        "summary": "Original summary",
                        "subject": "",
                        "category": "Original category",
                    },
                )
            )
            admin_id = dossier.owner_user_id
        assert await service.process_issuance(dossier_id) is None
        async with service._session.begin():  # noqa: SLF001
            assert (
                await service._session.scalar(  # noqa: SLF001
                    select(Certificate.id).where(Certificate.dossier_id == dossier_id)
                )
                is None
            )
        principal = AuthPrincipal(
            user_id=admin_id,
            session_id=uuid4(),
            email="admin@example.test",
            roles=("SUPER_ADMIN",),
            permissions=("public_content.manage",),
        )
        enqueued: list[UUID] = []
        editor = CertificateContentService(
            service._session,
            enqueue_issue=enqueued.append,  # noqa: SLF001
        )
        await editor.update(
            principal,
            dossier_id,
            CertificateContentRequest(
                title="Đồng diễn múa Saravan",
                summary="Mô tả được duyệt",
                subject="Trường Đại học Trà Vinh (TVU)",
                category="Certificate",
            ),
        )
        await editor.confirm(principal, dossier_id)
        assert enqueued == [dossier_id]
        assert await service.process_issuance(dossier_id) is None
        async with service._session.begin():  # noqa: SLF001
            assert await service._certificates.get_by_dossier(dossier_id) is None  # noqa: SLF001
        certificate = await service._prepare_certificate(dossier_id)  # noqa: SLF001
        versions = await service._certificates.list_versions(certificate.id)  # noqa: SLF001
        asset = versions[0].metadata_json["asset"]
        assert asset == {
            "title": "Đồng diễn múa Saravan",
            "summary": "Mô tả được duyệt",
            "category": "Certificate",
            "categoryCode": "CERT",
            "subject": "Trường Đại học Trà Vinh (TVU)",
        }
        await service._session.rollback()  # noqa: SLF001
        with pytest.raises(CertificateConflictError, match="already frozen"):
            await editor.update(
                principal,
                dossier_id,
                CertificateContentRequest(title="Changed", category="Changed"),
            )
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_admin_can_confirm_content_while_payment_is_pending() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.PAYMENT_PENDING, existing_certificate=False
        )
        async with service._session.begin():  # noqa: SLF001
            dossier = await service._session.get(Dossier, dossier_id)  # noqa: SLF001
            assert dossier is not None
            service._session.add(  # noqa: SLF001
                CertificateContentDraft(
                    dossier_id=dossier_id,
                    content_json={
                        "title": "Tác phẩm",
                        "summary": "",
                        "subject": "",
                        "category": "Di sản văn hóa",
                    },
                )
            )
            admin_id = dossier.owner_user_id
        principal = AuthPrincipal(
            user_id=admin_id,
            session_id=uuid4(),
            email="admin@example.test",
            roles=("SUPER_ADMIN",),
            permissions=("public_content.manage",),
        )
        enqueued: list[UUID] = []
        editor = CertificateContentService(
            service._session,
            enqueue_issue=enqueued.append,  # noqa: SLF001
        )
        with pytest.raises(CertificateConflictError, match="active system category"):
            await editor.update(
                principal,
                dossier_id,
                CertificateContentRequest(title="Tên mới", category="Danh mục mới"),
            )
        await editor.update(
            principal,
            dossier_id,
            CertificateContentRequest(title="Tên mới", category="Certificate"),
        )
        draft = await editor.confirm(principal, dossier_id)
        assert draft.confirmed_at is not None
        assert enqueued == []
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


@pytest.mark.parametrize(
    "public_base_url",
    (
        "http://cns.example",
        "https://user:password@cns.example",
        "https://cns.example/?tracking=1",
        "https://cns.example/#section",
    ),
)
def test_certificate_qr_rejects_an_unsafe_public_origin(
    public_base_url: str,
) -> None:
    with pytest.raises(PublicShareConfigurationError):
        CertificateService(
            session=cast(AsyncSession, object()),
            media_gateway=cast(MediaGateway, object()),
            storage=cast(CertificateStorage, object()),
            renderer=cast(CertificatePdfRenderer, FailingRenderer()),
            metadata_builder=CertificateMetadataBuilder(),
            numbering=CertificateNumberingService(),
            payload_cipher=OutboxPayloadCipher(
                key=bytes(range(32)),
                key_id="certificate-test-v1",
            ),
            public_base_url=public_base_url,
            environment="production",
            delivery_ttl_seconds=300,
            validity_days=365,
        )


def test_pending_anchor_is_a_noop_and_safe_to_replay() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.ANCHOR_PENDING
        )
        assert await service.process_issuance(dossier_id) is None
        assert await service.process_issuance(dossier_id) is None
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_duplicate_issue_event_returns_one_logical_certificate() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.CERTIFICATE_ISSUED,
            enforce_foreign_keys=True,
        )
        first = await service.process_issuance(dossier_id)
        second = await service.process_issuance(dossier_id)
        assert first is not None
        assert second is not None
        assert first.id == second.id
        assert first.certificate_number == second.certificate_number
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_failed_pdf_keeps_issuance_recoverable() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(DossierStatus.ANCHORED)
        with pytest.raises(CertificateGenerationError):
            await service.process_issuance(dossier_id)
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_recovery_selects_confirmed_anchor_before_pdf_exists() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(DossierStatus.ANCHORED)

        async with service._session.begin():  # noqa: SLF001
            candidate_ids = await _publication_recovery_candidate_ids(
                service._session,  # noqa: SLF001
                batch_size=100,
            )

        assert candidate_ids == (dossier_id,)
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_recovery_selects_paid_dossier_before_certificate_was_prepared() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(DossierStatus.PAID)

        async with service._session.begin():  # noqa: SLF001
            certificate = await service._certificates.get_by_dossier(dossier_id)  # noqa: SLF001
            assert certificate is not None
            version = await service._session.scalar(  # noqa: SLF001
                select(CertificateVersion).where(
                    CertificateVersion.certificate_id == certificate.id,
                    CertificateVersion.version_no == certificate.current_version_no,
                )
            )
            assert version is not None
            transaction = await service._session.get(  # noqa: SLF001
                BlockchainTransaction,
                version.blockchain_transaction_id,
            )
            assert transaction is not None
            transaction.method = "recordProof"
            version.blockchain_transaction_id = None
            await service._session.delete(version)  # noqa: SLF001
            await service._session.delete(certificate)  # noqa: SLF001

        async with service._session.begin():  # noqa: SLF001
            candidate_ids = await _publication_recovery_candidate_ids(
                service._session,  # noqa: SLF001
                batch_size=100,
            )

        assert candidate_ids == (dossier_id,)
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_version_pdf_preserves_anchored_metadata() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.CERTIFICATE_ISSUED,
            enforce_foreign_keys=True,
        )
        service._renderer = cast(CertificatePdfRenderer, SuccessfulRenderer())  # noqa: SLF001
        service._storage = cast(CertificateStorage, SuccessfulStorage())  # noqa: SLF001
        async with service._session.begin():  # noqa: SLF001
            certificate = await service._certificates.get_by_dossier(dossier_id)  # noqa: SLF001
            assert certificate is not None
            version = await service._certificates.get_version(  # noqa: SLF001
                (
                    await service._certificates.list_versions(certificate.id)  # noqa: SLF001
                )[0].id
            )
            assert version is not None
            version_id = version.id
            original_metadata = dict(version.metadata_json)
            original_hash = version.metadata_hash

        await service.render_version(version_id)

        async with service._session.begin():  # noqa: SLF001
            rendered_version = await service._certificates.get_version(version_id)  # noqa: SLF001
            rendered_certificate = await service._certificates.get_by_dossier(  # noqa: SLF001
                dossier_id
            )
        assert rendered_version is not None and rendered_certificate is not None
        assert rendered_version.pdf_media_id == rendered_certificate.pdf_media_id
        assert rendered_version.metadata_json == original_metadata
        assert rendered_version.metadata_hash == original_hash
        async with service._session.begin():  # noqa: SLF001
            audit_rows = (
                await service._session.scalars(  # noqa: SLF001
                    select(AuditLog).where(
                        AuditLog.action == "certificate.version.rendered"
                    )
                )
            ).all()
        assert len(audit_rows) == 1
        assert audit_rows[0].actor_service == "certificate-issuance-worker"
        assert audit_rows[0].resource_id == str(version_id)
        assert audit_rows[0].after_json == {"pdf_ready": True}
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


@pytest.mark.parametrize("render_fails_once", [False, True])
def test_successful_issuance_is_audited_once_across_worker_replay(
    render_fails_once: bool,
) -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(DossierStatus.ANCHORED)
        if render_fails_once:
            with pytest.raises(CertificateGenerationError):
                await service.process_issuance(dossier_id)
            # A retried delivery cannot depend on the previous session's identity map.
            service._session.expunge_all()  # noqa: SLF001
        service._renderer = cast(CertificatePdfRenderer, SuccessfulRenderer())  # noqa: SLF001
        service._storage = cast(CertificateStorage, SuccessfulStorage())  # noqa: SLF001

        first = await service.process_issuance(dossier_id)
        service._session.expunge_all()  # noqa: SLF001
        second = await service.process_issuance(dossier_id)
        assert first is not None and second is not None
        assert first.id == second.id
        assert first.pdf_ready is True

        async with service._session.begin():  # noqa: SLF001
            session = service._session  # noqa: SLF001
            issued = await session.scalars(
                select(Certificate.id).where(Certificate.dossier_id == dossier_id)
            )
            assert issued.one() == first.id
            versions = await session.scalars(
                select(CertificateVersion.version_no).where(
                    CertificateVersion.certificate_id == first.id
                )
            )
            assert versions.one() == 1
            public_work = await PublicWorkRepository(
                service._session  # noqa: SLF001
            ).get_by_dossier_id(dossier_id)
        assert public_work is not None
        assert public_work.certificate_id == first.id
        assert public_work.publication_status is PublicationStatus.DRAFT
        assert public_work.visibility is PublicWorkVisibility.PRIVATE

        async with service._session.begin():  # noqa: SLF001
            audit_rows = (
                await service._session.scalars(  # noqa: SLF001
                    select(AuditLog).where(AuditLog.action == "certificate.issued")
                )
            ).all()
        assert len(audit_rows) == 1
        assert audit_rows[0].actor_service == "certificate-issuance-worker"
        assert audit_rows[0].resource_id == str(first.id)
        assert audit_rows[0].after_json == {
            "status": "ACTIVE",
            "pdf_ready": True,
        }
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_issuance_persists_pdf_media_before_linking_certificate() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(
            DossierStatus.ANCHORED,
            enforce_foreign_keys=True,
        )
        service._renderer = cast(  # noqa: SLF001
            CertificatePdfRenderer,
            SuccessfulRenderer(),
        )
        service._storage = cast(  # noqa: SLF001
            CertificateStorage,
            SuccessfulStorage(),
        )

        issued = await service.process_issuance(dossier_id)

        assert issued is not None and issued.pdf_ready is True
        async with service._session.begin():  # noqa: SLF001
            certificate = await service._certificates.get_by_dossier(  # noqa: SLF001
                dossier_id
            )
            assert certificate is not None
            media = await service._session.get(  # noqa: SLF001
                MediaAsset,
                certificate.pdf_media_id,
            )
        assert media is not None
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_existing_pdf_repairs_interrupted_issuance_and_public_draft() -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(DossierStatus.ANCHORED)
        service._renderer = cast(CertificatePdfRenderer, SuccessfulRenderer())  # noqa: SLF001
        service._storage = cast(CertificateStorage, SuccessfulStorage())  # noqa: SLF001

        issued = await service.process_issuance(dossier_id)
        assert issued is not None and issued.pdf_ready is True

        # Reproduce a legacy/interrupted deployment: the PDF upload committed,
        # but the dossier transition and editorial draft did not.
        async with service._session.begin():  # noqa: SLF001
            dossier = await service._dossiers.get_by_id(dossier_id)  # noqa: SLF001
            assert dossier is not None
            dossier._set_status_from_workflow(DossierStatus.ANCHORED)
            certificate = await service._certificates.get_by_dossier(  # noqa: SLF001
                dossier_id
            )
            assert certificate is not None
            version = (
                await service._certificates.list_versions(certificate.id)  # noqa: SLF001
            )[0]
            version.pdf_media_id = None
            await service._session.execute(  # noqa: SLF001
                delete(PublicWork).where(PublicWork.dossier_id == dossier_id)
            )

        repaired = await service.process_issuance(dossier_id)
        assert repaired is not None and repaired.id == issued.id

        async with service._session.begin():  # noqa: SLF001
            dossier = await service._dossiers.get_by_id(dossier_id)  # noqa: SLF001
            public_work = await PublicWorkRepository(
                service._session  # noqa: SLF001
            ).get_by_dossier_id(dossier_id)
            certificate = await service._certificates.get_by_dossier(  # noqa: SLF001
                dossier_id
            )
            assert certificate is not None
            version = (
                await service._certificates.list_versions(certificate.id)  # noqa: SLF001
            )[0]
            audit_rows = (
                await service._session.scalars(  # noqa: SLF001
                    select(AuditLog).where(AuditLog.action == "certificate.issued")
                )
            ).all()
        assert dossier is not None
        assert dossier.status is DossierStatus.CERTIFICATE_ISSUED
        assert public_work is not None
        assert public_work.certificate_id == repaired.id
        assert public_work.publication_status is PublicationStatus.DRAFT
        assert version.pdf_media_id == certificate.pdf_media_id
        assert len(audit_rows) == 2
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())


def test_issuance_rolls_back_business_state_when_audit_fails(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    async def scenario() -> None:
        service, engine, dossier_id = await _issuance_service(DossierStatus.ANCHORED)
        service._renderer = cast(CertificatePdfRenderer, SuccessfulRenderer())  # noqa: SLF001
        service._storage = cast(CertificateStorage, SuccessfulStorage())  # noqa: SLF001

        def reject_audit(**_: object) -> None:
            raise RuntimeError("audit unavailable")

        monkeypatch.setattr(service._audit_service, "record", reject_audit)  # noqa: SLF001
        with pytest.raises(RuntimeError, match="audit unavailable"):
            await service.process_issuance(dossier_id)

        async with service._session.begin():  # noqa: SLF001
            certificate = await service._certificates.get_by_dossier(dossier_id)  # noqa: SLF001
            dossier = await service._dossiers.get_by_id(dossier_id)  # noqa: SLF001
        assert certificate is not None and dossier is not None
        assert certificate.pdf_media_id is None
        assert dossier.status is DossierStatus.ANCHORED
        await service._session.close()  # noqa: SLF001
        await engine.dispose()

    asyncio.run(scenario())
