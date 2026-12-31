import asyncio
import hashlib
from datetime import UTC, datetime
from uuid import uuid4

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.db.base import Base
from app.modules.audit.models import AuditLog
from app.modules.auth.models import User, UserStatus
from app.modules.auth.session_service import AuthPrincipal
from app.modules.dossiers.models import (
    Category,
    Dossier,
    DossierEvidence,
    DossierVersion,
)
from app.modules.media.encryption import DocumentEncryptionKeyring
from app.modules.media.errors import (
    MediaForbiddenError,
    MediaInvalidStateError,
    MediaNotFoundError,
    MediaSignatureInvalidError,
    MediaUploadMetadataMismatchError,
    MediaValidationError,
)
from app.modules.media.gateway import (
    ProviderAssetMetadata,
    StoredEncryptedAsset,
    UploadAuthorization,
)
from app.modules.media.models import (
    MediaAsset,
    MediaConfidentiality,
    MediaEncryptionStatus,
    MediaStatus,
)
from app.modules.media.service import MediaService
from app.modules.media.types import (
    MediaPurpose,
    UploadCompletion,
    UploadIntent,
)

NOW = datetime(2026, 7, 30, 8, 0, tzinfo=UTC)


class RecordingMediaGateway:
    def __init__(self) -> None:
        self.signature_valid = True
        self.metadata: ProviderAssetMetadata | None = None
        self.existing_metadata: ProviderAssetMetadata | None = None
        self.deleted: list[tuple[str, str]] = []
        self.delete_options: list[tuple[str | None, bool]] = []
        self.inspection_jobs: list[str] = []
        self.download_content: bytes | None = None

    async def create_upload_signature(
        self,
        *,
        public_id: str,
        resource_type: str,
        timestamp: int,
        allowed_format: str,
        max_bytes: int,
    ) -> UploadAuthorization:
        return UploadAuthorization(
            upload_url="https://api.cloudinary.test/image/upload",
            cloud_name="test-cloud",
            api_key="test-key",
            signature="signed-upload",
            parameters={
                "allowed_formats": allowed_format,
                "max_file_size": str(max_bytes),
                "overwrite": "false",
                "public_id": public_id,
                "timestamp": str(timestamp),
                "type": "authenticated",
            },
        )

    def verify_upload_result(
        self,
        *,
        public_id: str,
        version: int,
        signature: str,
    ) -> bool:
        return self.signature_valid

    async def get_asset_metadata(
        self,
        *,
        public_id: str,
        resource_type: str,
    ) -> ProviderAssetMetadata:
        assert self.metadata is not None
        return self.metadata

    async def find_asset_metadata(
        self,
        *,
        public_id: str,
        resource_type: str,
    ) -> ProviderAssetMetadata | None:
        _ = public_id, resource_type
        return self.existing_metadata

    async def download_asset(
        self,
        *,
        public_id: str,
        resource_type: str,
        file_format: str,
        max_bytes: int,
    ) -> bytes:
        if self.download_content is None:
            raise AssertionError("Inspection is outside this service test.")
        return self.download_content

    async def upload_encrypted_asset(
        self,
        *,
        public_id: str,
        content: bytes,
    ) -> StoredEncryptedAsset:
        return StoredEncryptedAsset(
            public_id=public_id,
            version=1,
            bytes=len(content),
        )

    def create_signed_delivery_url(
        self,
        *,
        public_id: str,
        resource_type: str,
        file_format: str,
        expires_at: int,
    ) -> str:
        return f"https://api.cloudinary.test/download?expires_at={expires_at}"

    async def delete_asset(
        self,
        *,
        public_id: str,
        resource_type: str,
        provider_asset_id: str | None = None,
        purge_backups: bool = False,
    ) -> None:
        self.deleted.append((public_id, resource_type))
        self.delete_options.append((provider_asset_id, purge_backups))

    async def close(self) -> None:
        return None


async def _build_service(
    *,
    encryption_keyring: DocumentEncryptionKeyring | None = None,
    single_copy_storage_enabled: bool = False,
) -> tuple[
    MediaService,
    RecordingMediaGateway,
    async_sessionmaker[AsyncSession],
    AsyncEngine,
    dict[str, User],
]:
    engine = create_async_engine("sqlite+aiosqlite://")
    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)

    users = {
        name: User(
            id=uuid4(),
            email=f"{name}@cnsgroup.vn",
            password_hash="not-used",
            status=UserStatus.ACTIVE,
        )
        for name in ("owner", "stranger")
    }
    async with session_factory() as session:
        session.add_all(users.values())
        await session.commit()

    gateway = RecordingMediaGateway()
    service = MediaService(
        session=session_factory(),
        gateway=gateway,
        environment="local",
        signature_ttl_seconds=3_600,
        delivery_ttl_seconds=300,
        avatar_max_bytes=5_242_880,
        evidence_max_bytes=20_971_520,
        enqueue_inspection=lambda media_id: gateway.inspection_jobs.append(
            str(media_id)
        ),
        clock=lambda: NOW,
        encryption_keyring=encryption_keyring,
        single_copy_storage_enabled=single_copy_storage_enabled,
    )
    return service, gateway, session_factory, engine, users


def _principal(user: User) -> AuthPrincipal:
    return AuthPrincipal(
        user_id=user.id,
        session_id=uuid4(),
        email=user.email,
        roles=("APPLICANT",),
    )


def test_signed_upload_completion_delivery_and_delete() -> None:
    async def exercise() -> None:
        service, gateway, session_factory, engine, users = await _build_service()
        owner = _principal(users["owner"])

        issued = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.AVATAR,
                filename="portrait.png",
                mime_type="image/png",
                size=2_048,
            ),
        )
        assert issued.public_id.startswith(
            f"cns/local/owners/{owner.user_id}/uploads/avatar/"
        )
        assert issued.parameters["public_id"] == issued.public_id
        assert issued.expires_at == int(NOW.timestamp()) + 3_600

        gateway.metadata = ProviderAssetMetadata(
            public_id=issued.public_id,
            version=17,
            resource_type="image",
            delivery_type="authenticated",
            file_format="png",
            bytes=2_048,
            width=512,
            height=512,
            sha256="f" * 64,
            provider_asset_id="cloudinary-immutable-asset-id",
        )
        completed = await service.complete_upload(
            owner,
            UploadCompletion(
                media_id=issued.media_id,
                public_id=issued.public_id,
                version=17,
                signature="valid-result-signature",
            ),
        )
        assert completed.status is MediaStatus.QUARANTINED
        assert completed.width == 512
        async with session_factory() as session:
            quarantined = await session.get(MediaAsset, issued.media_id)
            assert quarantined is not None
            assert quarantined.sha256 is None
            assert quarantined.storage_provider == "CLOUDINARY"
            assert quarantined.provider_asset_id == "cloudinary-immutable-asset-id"
            assert quarantined.confidentiality is MediaConfidentiality.PRIVATE

        assert gateway.inspection_jobs == [str(issued.media_id)]

        replayed = await service.complete_upload(
            owner,
            UploadCompletion(
                media_id=issued.media_id,
                public_id=issued.public_id,
                version=17,
                signature="valid-result-signature",
            ),
        )
        assert replayed.status is MediaStatus.QUARANTINED
        assert gateway.inspection_jobs == [str(issued.media_id), str(issued.media_id)]

        with pytest.raises(MediaInvalidStateError):
            await service.create_signed_url(owner, issued.media_id)

        async with session_factory() as session:
            asset = await session.get(MediaAsset, issued.media_id)
            assert asset is not None
            asset.status = MediaStatus.ACTIVE
            await session.commit()

        delivery = await service.create_signed_url(owner, issued.media_id)
        assert delivery.expires_at == int(NOW.timestamp()) + 300
        assert "expires_at=" in delivery.url

        await service.delete_asset(owner, issued.media_id)
        assert gateway.deleted == [(issued.public_id, "image")]
        async with session_factory() as session:
            asset = await session.get(MediaAsset, issued.media_id)
            assert asset is not None
            assert asset.status is MediaStatus.DELETED
            assert asset.deleted_at is not None
            assert asset.deleted_at.replace(tzinfo=UTC) == NOW
            audit_actions = (
                await session.scalars(
                    select(AuditLog.action)
                    .where(AuditLog.resource_id == str(issued.media_id))
                    .order_by(AuditLog.created_at)
                )
            ).all()
            assert audit_actions == [
                "media.upload_authorized",
                "media.upload_quarantined",
                "media.inspection_requeued",
                "media.delivery_signed",
                "media.deleted",
            ]

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_linked_dossier_evidence_cannot_be_deleted_from_media_service() -> None:
    async def exercise() -> None:
        service, gateway, session_factory, engine, users = await _build_service()
        owner = users["owner"]
        media_id = uuid4()
        dossier_id = uuid4()
        version_id = uuid4()
        category = Category(
            id=uuid4(), code="retention", slug="retention", name="Retention"
        )
        dossier = Dossier(
            id=dossier_id,
            code="CNS-RETENTION-TEST",
            title="Submitted source",
            owner_user_id=owner.id,
            category_id=category.id,
            current_version_no=1,
        )
        media = MediaAsset(
            id=media_id,
            owner_user_id=owner.id,
            purpose=MediaPurpose.DOSSIER_EVIDENCE.value,
            cloudinary_public_id="retained-source-object",
            resource_type="raw",
            access_mode="authenticated",
            original_filename="original.pdf",
            mime_type="application/pdf",
            bytes=1_024,
            status=MediaStatus.ACTIVE,
        )
        version = DossierVersion(
            id=version_id,
            dossier_id=dossier.id,
            version_no=1,
            snapshot_json={"title": dossier.title},
            canonical_hash="a" * 64,
            submitted_by=owner.id,
            submitted_at=NOW,
        )
        evidence = DossierEvidence(
            id=uuid4(),
            dossier_id=dossier.id,
            dossier_version_id=version.id,
            media_asset_id=media.id,
            evidence_type="SOURCE",
            title="Original submitted PDF",
        )
        async with session_factory() as session:
            session.add_all([category, dossier, media, version, evidence])
            await session.commit()

        with pytest.raises(MediaInvalidStateError):
            await service.delete_asset(_principal(owner), media.id)

        assert gateway.deleted == []
        async with session_factory() as session:
            retained = await session.get(MediaAsset, media.id)
            assert retained is not None
            assert retained.status is MediaStatus.ACTIVE
            assert retained.deleted_at is None

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_community_post_image_upload_persists_purpose_and_bounds_intent() -> None:
    async def exercise() -> None:
        service, gateway, session_factory, engine, users = await _build_service()
        owner = _principal(users["owner"])
        issued = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.COMMUNITY_POST,
                filename="post-image.webp",
                mime_type="image/webp",
                size=5_242_880,
            ),
        )
        assert "/community-post/" in issued.public_id
        assert issued.parameters["allowed_formats"] == "webp"
        async with session_factory() as session:
            asset = await session.get(MediaAsset, issued.media_id)
            assert asset is not None
            assert asset.purpose == MediaPurpose.COMMUNITY_POST.value
            assert asset.status is MediaStatus.PENDING

        for intent in (
            UploadIntent(
                purpose=MediaPurpose.COMMUNITY_POST,
                filename="post-image.gif",
                mime_type="image/gif",
                size=2_048,
            ),
            UploadIntent(
                purpose=MediaPurpose.COMMUNITY_POST,
                filename="post-image.png",
                mime_type="image/png",
                size=5_242_881,
            ),
        ):
            with pytest.raises(MediaValidationError):
                await service.create_upload_signature(owner, intent)

        assert len(gateway.inspection_jobs) == 0
        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_community_cover_upload_is_private_and_bounds_image_intent() -> None:
    async def exercise() -> None:
        service, gateway, session_factory, engine, users = await _build_service()
        owner = _principal(users["owner"])
        issued = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.COMMUNITY_COVER,
                filename="profile-cover.webp",
                mime_type="image/webp",
                size=5_242_880,
            ),
        )
        assert "/community-cover/" in issued.public_id
        assert issued.parameters["allowed_formats"] == "webp"
        assert issued.parameters["type"] == "authenticated"
        async with session_factory() as session:
            asset = await session.get(MediaAsset, issued.media_id)
            assert asset is not None
            assert asset.purpose == MediaPurpose.COMMUNITY_COVER.value
            assert asset.confidentiality is MediaConfidentiality.PRIVATE
            assert asset.status is MediaStatus.PENDING

        for intent in (
            UploadIntent(
                purpose=MediaPurpose.COMMUNITY_COVER,
                filename="profile-cover.gif",
                mime_type="image/gif",
                size=2_048,
            ),
            UploadIntent(
                purpose=MediaPurpose.COMMUNITY_COVER,
                filename="profile-cover.png",
                mime_type="image/png",
                size=5_242_881,
            ),
        ):
            with pytest.raises(MediaValidationError):
                await service.create_upload_signature(owner, intent)

        assert len(gateway.inspection_jobs) == 0
        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_upload_session_reuses_asset_and_recovers_provider_upload() -> None:
    async def exercise() -> None:
        service, gateway, session_factory, engine, users = await _build_service()
        owner = _principal(users["owner"])
        session_id = uuid4()
        intent = UploadIntent(
            purpose=MediaPurpose.AVATAR,
            filename="portrait.png",
            mime_type="image/png",
            size=2_048,
            session_id=session_id,
        )

        first = await service.create_upload_signature(owner, intent)
        assert first.existing_asset is None
        gateway.existing_metadata = ProviderAssetMetadata(
            public_id=first.public_id,
            version=17,
            resource_type="image",
            delivery_type="authenticated",
            file_format="png",
            bytes=2_048,
            width=512,
            height=512,
            provider_asset_id="cloudinary-immutable-asset-id",
        )

        retried = await service.create_upload_signature(owner, intent)
        assert retried.media_id == first.media_id
        assert retried.public_id == first.public_id
        assert retried.existing_asset is not None
        assert retried.existing_asset.status is MediaStatus.QUARANTINED
        assert gateway.inspection_jobs == [str(first.media_id)]

        async with session_factory() as session:
            asset = await session.get(MediaAsset, first.media_id)
            assert asset is not None
            assert asset.cloudinary_version == 17
            assert asset.provider_asset_id == "cloudinary-immutable-asset-id"

        with pytest.raises(MediaUploadMetadataMismatchError):
            await service.create_upload_signature(
                owner,
                UploadIntent(
                    purpose=MediaPurpose.AVATAR,
                    filename="different.png",
                    mime_type="image/png",
                    size=2_048,
                    session_id=session_id,
                ),
            )
        with pytest.raises(MediaForbiddenError):
            await service.create_upload_signature(
                _principal(users["stranger"]),
                intent,
            )

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_legacy_raw_upload_session_recovers_with_the_provider_extension() -> None:
    async def exercise() -> None:
        service, gateway, session_factory, engine, users = await _build_service()
        owner = _principal(users["owner"])
        session_id = uuid4()
        intent = UploadIntent(
            purpose=MediaPurpose.DOSSIER_EVIDENCE,
            filename="Báo cáo Proteus.docx",
            mime_type=(
                "application/vnd.openxmlformats-officedocument."
                "wordprocessingml.document"
            ),
            size=5_600_000,
            session_id=session_id,
        )
        first = await service.create_upload_signature(owner, intent)
        legacy_public_id = first.public_id.removesuffix(".docx")
        async with session_factory() as session:
            asset = await session.get(MediaAsset, first.media_id)
            assert asset is not None
            asset.cloudinary_public_id = legacy_public_id
            await session.commit()

        gateway.existing_metadata = ProviderAssetMetadata(
            public_id=first.public_id,
            version=17,
            resource_type="raw",
            delivery_type="authenticated",
            file_format="docx",
            bytes=5_600_000,
            provider_asset_id="cloudinary-raw-asset-id",
        )
        retried = await service.create_upload_signature(owner, intent)

        assert retried.media_id == first.media_id
        assert retried.public_id == first.public_id
        assert retried.existing_asset is not None
        assert retried.existing_asset.status is MediaStatus.QUARANTINED
        assert gateway.inspection_jobs == [str(first.media_id)]

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_deleted_community_image_retries_provider_and_backup_purge() -> None:
    async def exercise() -> None:
        service, gateway, session_factory, engine, users = await _build_service()
        owner = _principal(users["owner"])
        issued = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.COMMUNITY_POST,
                filename="post-image.webp",
                mime_type="image/webp",
                size=2_048,
            ),
        )
        async with session_factory() as session:
            asset = await session.get(MediaAsset, issued.media_id)
            assert asset is not None
            asset.status = MediaStatus.DELETED
            asset.deleted_at = NOW
            asset.provider_asset_id = "cloudinary-community-asset"
            await session.commit()

        await service.delete_community_post_asset(
            owner,
            issued.media_id,
            owner_user_id=owner.user_id,
        )

        assert gateway.deleted == [(issued.public_id, "image")]
        assert gateway.delete_options == [("cloudinary-community-asset", True)]
        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


async def _store_encrypted_media(keyring, gateway, session_factory, owner):
    media_id = uuid4()
    content = b"private file bytes"
    digest = hashlib.sha256(content).hexdigest()
    encrypted = keyring.encrypt(content, media_id=media_id, sha256=digest)
    gateway.download_content = encrypted.ciphertext
    asset = MediaAsset(
        id=media_id,
        owner_user_id=owner.user_id,
        cloudinary_public_id="private/plaintext-removed",
        cloudinary_version=1,
        resource_type="image",
        access_mode="authenticated",
        original_filename="portrait.png",
        mime_type="image/png",
        bytes=len(content),
        sha256=digest,
        status=MediaStatus.ACTIVE,
        confidentiality=MediaConfidentiality.PRIVATE,
        encryption_status=MediaEncryptionStatus.ENCRYPTED,
        encryption_algorithm="AES-256-GCM",
        encryption_key_id=encrypted.key_id,
        encryption_nonce=encrypted.nonce,
        encryption_tag=encrypted.tag,
        encrypted_object_public_id="private/ciphertext",
        encrypted_object_version=9,
        encrypted_bytes=len(encrypted.ciphertext),
        encrypted_at=NOW,
    )
    async with session_factory() as session:
        session.add(asset)
        await session.commit()

    return media_id, content


@pytest.mark.parametrize(
    "status", [MediaStatus.QUARANTINED, MediaStatus.REJECTED, MediaStatus.DELETED]
)
def test_private_delivery_rechecks_status_after_storage_read(status, monkeypatch):
    async def exercise():
        keyring = DocumentEncryptionKeyring(
            active_key_id="document-v1", keys={"document-v1": b"k" * 32}
        )
        service, gateway, sessions, engine, users = await _build_service(
            encryption_keyring=keyring
        )
        owner = _principal(users["owner"])
        try:
            media_id, _ = await _store_encrypted_media(
                keyring, gateway, sessions, owner
            )
            signed = await service.create_signed_url(owner, media_id)
            assert signed.url == f"/api/v1/media/{media_id}/content"
            download = gateway.download_asset
            reads = 0

            async def read_then_revoke(**kwargs):
                nonlocal reads
                reads += 1
                data = await download(**kwargs)
                async with sessions.begin() as writer:
                    asset = await writer.get(MediaAsset, media_id)
                    asset.status = status
                return data

            monkeypatch.setattr(gateway, "download_asset", read_then_revoke)
            with pytest.raises(MediaInvalidStateError):
                await service.download_content(owner, media_id)
            with pytest.raises(MediaInvalidStateError):
                await service.download_content(owner, media_id)
            with pytest.raises(MediaInvalidStateError):
                await service.create_signed_url(owner, media_id)
            assert reads == 1
        finally:
            await engine.dispose()

    asyncio.run(exercise())


@pytest.mark.parametrize(
    ("purpose", "method"),
    [
        (MediaPurpose.COMMUNITY_POST, "download_community_post_image"),
        (MediaPurpose.AVATAR, "download_community_avatar"),
        (MediaPurpose.COMMUNITY_COVER, "download_community_cover"),
    ],
)
def test_community_delivery_rechecks_inspection_after_read(
    purpose, method, monkeypatch
):
    async def exercise():
        keyring = DocumentEncryptionKeyring(
            active_key_id="document-v1", keys={"document-v1": b"k" * 32}
        )
        service, gateway, sessions, engine, users = await _build_service(
            encryption_keyring=keyring
        )
        try:
            media_id, content = await _store_encrypted_media(
                keyring, gateway, sessions, _principal(users["owner"])
            )
            async with sessions.begin() as writer:
                asset = await writer.get(MediaAsset, media_id)
                asset.purpose = purpose.value
                asset.inspected_at = NOW
            deliver = getattr(service, method)
            assert (await deliver(media_id)).content == content
            download = gateway.download_asset

            async def read_then_reject(**kwargs):
                data = await download(**kwargs)
                async with sessions.begin() as writer:
                    asset = await writer.get(MediaAsset, media_id)
                    asset.status = MediaStatus.REJECTED
                return data

            monkeypatch.setattr(gateway, "download_asset", read_then_reject)
            with pytest.raises(MediaNotFoundError):
                await deliver(media_id)
        finally:
            await engine.dispose()

    asyncio.run(exercise())


@pytest.mark.parametrize("single_copy", [False, True])
def test_private_delivery_decrypts_only_after_owner_authorization(
    single_copy: bool,
) -> None:
    async def exercise() -> None:
        keyring = DocumentEncryptionKeyring(
            active_key_id="document-v1",
            keys={"document-v1": b"k" * 32},
        )
        service, gateway, session_factory, engine, users = await _build_service(
            encryption_keyring=keyring, single_copy_storage_enabled=single_copy
        )
        owner = _principal(users["owner"])
        media_id, content = await _store_encrypted_media(
            keyring, gateway, session_factory, owner
        )

        delivery = await service.download_content(owner, media_id)
        assert delivery.content == content
        assert delivery.mime_type == "image/png"
        signed = await service.create_signed_url(owner, media_id)
        assert signed.url == f"/api/v1/media/{media_id}/content"
        with pytest.raises(MediaForbiddenError):
            await service.download_content(_principal(users["stranger"]), media_id)
        await service.delete_asset(owner, media_id)
        assert gateway.deleted == [("private/ciphertext", "raw")]

        legacy = MediaAsset(
            id=uuid4(),
            owner_user_id=owner.user_id,
            cloudinary_public_id="private/legacy-plaintext",
            cloudinary_version=1,
            resource_type="image",
            access_mode="authenticated",
            original_filename="legacy.png",
            mime_type="image/png",
            bytes=10,
            status=MediaStatus.ACTIVE,
            confidentiality=MediaConfidentiality.PRIVATE,
            encryption_status=MediaEncryptionStatus.LEGACY_UNENCRYPTED,
        )
        async with session_factory() as session:
            session.add(legacy)
            await session.commit()
        if single_copy:
            signed_delivery = await service.create_signed_url(owner, legacy.id)
            assert signed_delivery.url.startswith(
                "https://api.cloudinary.test/download?"
            )
            with pytest.raises(MediaForbiddenError):
                await service.create_signed_url(
                    _principal(users["stranger"]), legacy.id
                )
        else:
            with pytest.raises(MediaInvalidStateError):
                await service.create_signed_url(owner, legacy.id)

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_completion_rejects_tampered_signature_and_provider_metadata() -> None:
    async def exercise() -> None:
        service, gateway, _, engine, users = await _build_service()
        owner = _principal(users["owner"])
        issued = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.AVATAR,
                filename="portrait.png",
                mime_type="image/png",
                size=2_048,
            ),
        )

        gateway.signature_valid = False
        with pytest.raises(MediaSignatureInvalidError):
            await service.complete_upload(
                owner,
                UploadCompletion(
                    media_id=issued.media_id,
                    public_id=issued.public_id,
                    version=17,
                    signature="tampered",
                ),
            )

        gateway.signature_valid = True
        gateway.metadata = ProviderAssetMetadata(
            public_id=issued.public_id,
            version=17,
            resource_type="image",
            delivery_type="authenticated",
            file_format="jpg",
            bytes=2_048,
        )
        with pytest.raises(MediaUploadMetadataMismatchError):
            await service.complete_upload(
                owner,
                UploadCompletion(
                    media_id=issued.media_id,
                    public_id=issued.public_id,
                    version=17,
                    signature="valid",
                ),
            )

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_owner_scope_blocks_delivery_and_delete() -> None:
    async def exercise() -> None:
        service, gateway, _, engine, users = await _build_service()
        owner = _principal(users["owner"])
        stranger = _principal(users["stranger"])
        issued = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.AVATAR,
                filename="portrait.png",
                mime_type="image/png",
                size=2_048,
            ),
        )

        for operation in (
            service.create_signed_url(stranger, issued.media_id),
            service.delete_asset(stranger, issued.media_id),
        ):
            with pytest.raises(MediaForbiddenError):
                await operation
        assert gateway.deleted == []

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_upload_policy_rejects_disallowed_type_size_and_extension() -> None:
    async def exercise() -> None:
        service, _, _, engine, users = await _build_service()
        owner = _principal(users["owner"])
        invalid_intents = (
            UploadIntent(
                purpose=MediaPurpose.AVATAR,
                filename="payload.pdf",
                mime_type="application/pdf",
                size=2_048,
            ),
            UploadIntent(
                purpose=MediaPurpose.AVATAR,
                filename="portrait.png",
                mime_type="image/png",
                size=5_242_881,
            ),
            UploadIntent(
                purpose=MediaPurpose.AVATAR,
                filename="portrait.jpg",
                mime_type="image/png",
                size=2_048,
            ),
            UploadIntent(
                purpose=MediaPurpose.DOSSIER_EVIDENCE,
                filename="invoice.exe.pdf",
                mime_type="application/pdf",
                size=2_048,
            ),
            UploadIntent(
                purpose=MediaPurpose.AVATAR,
                filename="portrait.png",
                mime_type="image/png",
                size=2_048,
                confidentiality=MediaConfidentiality.PUBLIC,
            ),
        )
        for intent in invalid_intents:
            with pytest.raises(MediaValidationError):
                await service.create_upload_signature(owner, intent)

        with pytest.raises(MediaValidationError, match="reuse an inspected"):
            await service.create_upload_signature(
                owner,
                UploadIntent(
                    purpose=MediaPurpose.PUBLIC_WORK,
                    filename="presentation.webm",
                    mime_type="video/webm",
                    size=2_048,
                    confidentiality=MediaConfidentiality.PUBLIC,
                ),
            )

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_evidence_upload_policy_allows_inspected_document_formats_only() -> None:
    async def exercise() -> None:
        service, _, _, engine, users = await _build_service()
        owner = _principal(users["owner"])
        docx = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.DOSSIER_EVIDENCE,
                filename="ownership-proof.docx",
                mime_type=(
                    "application/vnd.openxmlformats-officedocument."
                    "wordprocessingml.document"
                ),
                size=2_048,
            ),
        )
        assert docx.parameters["allowed_formats"] == "docx"
        assert docx.parameters["max_file_size"] == "2048"

        requested_formats = (
            (
                "slides.ppt",
                "application/vnd.ms-powerpoint",
                "ppt",
            ),
            (
                "slides.pptx",
                "application/vnd.openxmlformats-officedocument.presentationml.presentation",
                "pptx",
            ),
            ("notes.txt", "text/plain", "txt"),
            ("recording.mov", "video/quicktime", "mov"),
        )
        for filename, mime_type, file_format in requested_formats:
            issued = await service.create_upload_signature(
                owner,
                UploadIntent(
                    purpose=MediaPurpose.DOSSIER_EVIDENCE,
                    filename=filename,
                    mime_type=mime_type,
                    size=2_048,
                ),
            )
            assert issued.parameters["allowed_formats"] == file_format
            if file_format != "mov":
                assert issued.public_id.endswith(f".{file_format}")

        with pytest.raises(MediaValidationError):
            await service.create_upload_signature(
                owner,
                UploadIntent(
                    purpose=MediaPurpose.PUBLIC_WORK,
                    filename="ownership-proof.docx",
                    mime_type=(
                        "application/vnd.openxmlformats-officedocument."
                        "wordprocessingml.document"
                    ),
                    size=2_048,
                    confidentiality=MediaConfidentiality.PUBLIC,
                ),
            )

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_raw_upload_authorization_includes_the_validated_file_extension() -> None:
    async def exercise() -> None:
        service, _, _, engine, users = await _build_service()
        owner = _principal(users["owner"])
        authorization = await service.create_upload_signature(
            owner,
            UploadIntent(
                purpose=MediaPurpose.DOSSIER_EVIDENCE,
                filename="Báo cáo Proteus.docx",
                mime_type=(
                    "application/vnd.openxmlformats-officedocument."
                    "wordprocessingml.document"
                ),
                size=5_600_000,
                session_id=uuid4(),
            ),
        )

        # Cloudinary raw assets identify the format in their public ID. Signing
        # an extensionless ID makes a successful provider response fail the
        # client's exact upload-session check before /media/complete is called.
        assert authorization.public_id.endswith(".docx")
        assert authorization.parameters["public_id"] == authorization.public_id

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())
