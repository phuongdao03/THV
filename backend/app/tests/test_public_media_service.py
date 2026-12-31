import asyncio
import base64
import hashlib
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import cast
from unittest.mock import AsyncMock, MagicMock, patch
from uuid import UUID, uuid4

import pytest
from fastapi import HTTPException, Response
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.db.base import Base
from app.modules.audit.models import AuditLog
from app.modules.audit.service import AuditService
from app.modules.auth.models import User, UserStatus
from app.modules.auth.security import OutboxPayloadCipher
from app.modules.auth.session_service import AuthPrincipal
from app.modules.blockchain.models import (
    Certificate,
    CertificateStatus,
    CertificateVersion,
)
from app.modules.dossiers.models import (
    Category,
    Dossier,
    DossierEvidence,
    DossierStatus,
    DossierVersion,
    EvidenceVisibility,
)
from app.modules.media.encryption import DocumentEncryptionKeyring
from app.modules.media.errors import (
    MediaProviderRejectedError,
    MediaProviderUnavailableError,
)
from app.modules.media.gateway import (
    CloudinaryMediaGateway,
    PublicDerivativeGateway,
    PublicDerivativeMetadata,
)
from app.modules.media.models import MediaAsset, MediaEncryptionStatus, MediaStatus
from app.modules.public.catalog_repository import PublicWorkRepository, _thumbnail_url
from app.modules.public.errors import (
    PublicMediaValidationError,
    PublicWorkForbiddenError,
    PublicWorkNotFoundError,
)
from app.modules.public.media_delivery import PublicMediaDeliveryService
from app.modules.public.media_service import (
    PublicMediaInput,
    PublicMediaService,
    PublicMediaWorker,
    PublicVideoPresentationInput,
)
from app.modules.public.models import (
    DerivativeStatus,
    PublicationStatus,
    PublicMediaKind,
    PublicWork,
    PublicWorkMedia,
    PublicWorkVisibility,
    VideoControlsPreset,
    VideoFitMode,
    VideoQualityProfile,
)
from app.workers import public_media_tasks
from app.workers.celery_app import celery_app
from app.workers.public_media_tasks import reconcile_pending_public_media


class RecordingDispatcher:
    def __init__(self) -> None:
        self.ids: list[UUID] = []

    def enqueue(self, relation_id: UUID) -> None:
        self.ids.append(relation_id)


def test_pending_public_media_reconciliation_is_scheduled() -> None:
    assert reconcile_pending_public_media.name in celery_app.tasks
    assert (
        celery_app.conf.beat_schedule["reconcile-pending-public-media"]["task"]
        == reconcile_pending_public_media.name
    )


def test_legacy_video_cover_does_not_block_catalog_on_frame_extraction() -> None:
    relation = PublicWorkMedia(
        id=uuid4(),
        public_work_id=uuid4(),
        media_asset_id=uuid4(),
        media_kind=PublicMediaKind.VIDEO,
        derivative_url="/api/v1/public/works/old/media/video",
        poster_time_ms=8000,
    )
    assert _thumbnail_url(relation) is None
    relation.poster_ready = True
    assert _thumbnail_url(relation) == (
        f"/api/v1/public/works/{relation.public_work_id}/media/{relation.id}"
        "?poster=true&v=8000"
    )


class DerivativeGateway:
    def __init__(self) -> None:
        self.fail = True
        self.calls = 0

    async def create_public_derivative(self, **_: object) -> PublicDerivativeMetadata:
        self.calls += 1
        if self.fail:
            raise MediaProviderUnavailableError()
        return PublicDerivativeMetadata(
            public_id="ip-certificate/public/derivatives/relation",
            url=(
                "https://res.cloudinary.com/demo/image/upload/"
                "ip-certificate/public/derivatives/relation.webp"
            ),
            mime_type="image/webp",
            bytes=2048,
            width=1600,
            height=900,
        )

    async def close(self) -> None:
        return None


def _principal(user_id: UUID, *roles: str) -> AuthPrincipal:
    return AuthPrincipal(
        user_id=user_id,
        session_id=uuid4(),
        email="media-admin@example.test",
        roles=roles,
    )


def test_public_media_permissions_validation_order_removal_and_retry(
    tmp_path: Path,
) -> None:
    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'public-media.sqlite3').as_posix()}"
        )
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        owner_id = uuid4()
        work_id = uuid4()
        dossier_id = uuid4()
        dossier_version_id = uuid4()
        first_id = uuid4()
        second_id = uuid4()
        unsupported_id = uuid4()
        async with factory() as session:
            async with session.begin():
                session.add(
                    User(
                        id=owner_id,
                        email="media-admin@example.test",
                        password_hash="hash",
                        status=UserStatus.ACTIVE,
                    )
                )
                category = Category(code="MEDIA", name="Media", slug="media")
                session.add(category)
                await session.flush()
                session.add(
                    Dossier(
                        id=dossier_id,
                        code="DOS-PUBLIC-MEDIA",
                        owner_user_id=owner_id,
                        category_id=category.id,
                        title="Media work",
                        current_version_no=1,
                    )
                )
                session.add(
                    DossierVersion(
                        id=dossier_version_id,
                        dossier_id=dossier_id,
                        version_no=1,
                        snapshot_json={"dossier": {"title": "Media work"}},
                        canonical_hash="a" * 64,
                        submitted_by=owner_id,
                    )
                )
                session.add(
                    PublicWork(
                        id=work_id,
                        dossier_id=dossier_id,
                        owner_user_id=owner_id,
                        slug="media-work",
                        title="Media work",
                        short_description="Description",
                        category_id=category.id,
                        thumbnail_media_id=uuid4(),
                    )
                )
                session.add_all(
                    [
                        MediaAsset(
                            id=first_id,
                            owner_user_id=owner_id,
                            cloudinary_public_id="private/owner/first-source",
                            cloudinary_version=1,
                            resource_type="image",
                            access_mode="authenticated",
                            original_filename="first.png",
                            mime_type="image/png",
                            bytes=1024,
                            width=800,
                            height=600,
                            status=MediaStatus.ACTIVE,
                        ),
                        MediaAsset(
                            id=second_id,
                            owner_user_id=owner_id,
                            cloudinary_public_id="private/owner/second-source",
                            cloudinary_version=1,
                            resource_type="image",
                            access_mode="authenticated",
                            original_filename="second.jpg",
                            sha256="a" * 64,
                            encryption_status=MediaEncryptionStatus.NOT_REQUIRED,
                            mime_type="image/jpeg",
                            bytes=1024,
                            width=800,
                            height=600,
                            status=MediaStatus.ACTIVE,
                        ),
                        MediaAsset(
                            id=unsupported_id,
                            owner_user_id=owner_id,
                            cloudinary_public_id="private/owner/unsupported",
                            cloudinary_version=1,
                            resource_type="raw",
                            access_mode="authenticated",
                            original_filename="archive.zip",
                            mime_type="application/zip",
                            bytes=1024,
                            status=MediaStatus.ACTIVE,
                        ),
                    ]
                )
                session.add_all(
                    [
                        DossierEvidence(
                            dossier_id=dossier_id,
                            dossier_version_id=dossier_version_id,
                            media_asset_id=media_id,
                            evidence_type="SOURCE",
                            access_scope=EvidenceVisibility.PUBLIC_PREVIEW,
                            title=title,
                        )
                        for media_id, title in (
                            (first_id, "First image"),
                            (second_id, "Second image"),
                            (unsupported_id, "Unsupported source"),
                        )
                    ]
                )
            dispatcher = RecordingDispatcher()
            payload_cipher = OutboxPayloadCipher.from_base64(
                encoded_key=base64.b64encode(b"m" * 32).decode(),
                key_id="public-media-test-v1",
            )
            service = PublicMediaService(
                session=session,
                audit=AuditService(session),
                dispatcher=dispatcher,
                payload_cipher=payload_cipher,
            )
            admin = _principal(owner_id, "SUPER_ADMIN")
            with pytest.raises(PublicWorkForbiddenError):
                await service.attach(
                    _principal(owner_id, "USER"),
                    work_id,
                    PublicMediaInput(first_id, 0, None, "Alt"),
                    request_id="forbidden",
                )
            with pytest.raises(PublicMediaValidationError):
                await service.attach(
                    admin,
                    work_id,
                    PublicMediaInput(unsupported_id, 0, None, None),
                    request_id="unsupported",
                )
            with pytest.raises(PublicMediaValidationError):
                await service.attach(
                    admin,
                    work_id,
                    PublicMediaInput(first_id, 0, None, ""),
                    request_id="missing-alt",
                )
            first = await service.attach(
                admin,
                work_id,
                PublicMediaInput(first_id, 10, " First ", " First image "),
                request_id="first",
            )
            second = await service.attach(
                admin,
                work_id,
                PublicMediaInput(second_id, 5, None, "Second image"),
                request_id="second",
            )
            assert dispatcher.ids == [first.id, second.id]
            await service.reorder(
                admin,
                work_id,
                (first.id, second.id),
                request_id="order",
            )
            rows = await service.list_admin(admin, work_id)
            assert tuple(row.id for row in rows) == (first.id, second.id)
            assert tuple(row.sort_order for row in rows) == (0, 1)

            gateway = DerivativeGateway()
            worker = PublicMediaWorker(
                session=session,
                gateway=cast(PublicDerivativeGateway, gateway),
                environment="local",
                payload_cipher=payload_cipher,
            )
            with pytest.raises(MediaProviderUnavailableError):
                await worker.process(first.id)
            failed = await session.get(PublicWorkMedia, first.id)
            assert failed is not None
            assert failed.derivative_status is DerivativeStatus.FAILED
            assert failed.attempt_count == 1

            gateway.fail = False
            await worker.process(first.id)
            await worker.process(first.id)
            ready = await session.get(PublicWorkMedia, first.id)
            assert ready is not None
            assert ready.derivative_status is DerivativeStatus.READY
            assert ready.attempt_count == 2
            assert gateway.calls == 2

            gallery = await service.list_public(work_id)
            assert len(gallery) == 1
            assert gallery[0].kind is PublicMediaKind.IMAGE
            assert gallery[0].is_thumbnail is False
            serialized = repr(gallery[0])
            assert "first-source" not in serialized
            assert gallery[0].url is not None
            assert "derivatives/relation" in gallery[0].url

            single_copy_worker = PublicMediaWorker(
                session=session,
                gateway=cast(PublicDerivativeGateway, gateway),
                environment="local",
                payload_cipher=payload_cipher,
                single_copy_storage_enabled=True,
            )
            await single_copy_worker.process(second.id)
            assert gateway.calls == 2
            assert second.derivative_status is DerivativeStatus.READY
            assert second.derivative_public_id is None
            assert (
                second.derivative_url
                == f"/api/v1/public/works/{work_id}/media/{second.id}"
            )

            await service.remove(
                admin,
                work_id,
                first.id,
                request_id="remove",
            )
            assert await session.get(MediaAsset, first_id) is not None
            assert await session.get(PublicWorkMedia, first.id) is None
            audit_count = await session.scalar(
                select(func.count()).select_from(AuditLog)
            )
            assert audit_count == 4
        await engine.dispose()

    asyncio.run(exercise())


def test_public_video_worker_creates_a_safe_playable_derivative(tmp_path: Path) -> None:
    content = b"retained private video bytes"
    digest = hashlib.sha256(content).hexdigest()
    keyring = DocumentEncryptionKeyring(active_key_id="test", keys={"test": b"k" * 32})
    video_id = uuid4()
    encrypted = keyring.encrypt(content, media_id=video_id, sha256=digest)

    class VideoGateway:
        corrupt = True
        reject = False
        reject_as_bad_request = False
        upload_count = 0
        pending = False
        ready = False
        hls_ready = False

        async def public_derivative_ready(self, url: str) -> bool:
            assert url.startswith("https://res.cloudinary.com/")
            if url.endswith(".m3u8"):
                return self.hls_ready
            return self.ready

        async def download_asset(self, **kwargs: object) -> bytes:
            assert kwargs["public_id"] == "private/encrypted-video.bin"
            assert kwargs["resource_type"] == "raw"
            assert kwargs["max_bytes"] == len(encrypted.ciphertext)
            return (
                b"x" * len(encrypted.ciphertext)
                if self.corrupt
                else encrypted.ciphertext
            )

        async def create_public_derivative(
            self, **kwargs: object
        ) -> PublicDerivativeMetadata:
            self.upload_count += 1
            if self.reject_as_bad_request:
                raise MediaProviderRejectedError()
            if self.reject:
                raise MediaProviderUnavailableError()
            assert kwargs["source_resource_type"] == "video"
            assert kwargs["source_format"] == "mp4"
            assert kwargs["source_content"] == content
            assert kwargs["transformation"] == "c_limit,w_640,q_auto:eco,vc_auto,f_mp4"
            assert kwargs["eager_transformations"] == (
                f"so_{'auto' if self.upload_count == 1 else '8'},q_auto,f_webp",
                "sp_auto:maxres_720p/f_m3u8",
            )
            assert str(kwargs["derivative_public_id"]).startswith("cns/local/dossiers/")
            assert "/versions/1/public/" in str(kwargs["derivative_public_id"])
            return PublicDerivativeMetadata(
                public_id="ip-certificate/public/derivatives/video-relation",
                url=(
                    "https://res.cloudinary.com/demo/video/upload/"
                    + (
                        "c_limit,w_640,q_auto:eco,vc_auto,f_mp4/"
                        if self.pending
                        else ""
                    )
                    + "ip-certificate/public/derivatives/video-relation.mp4"
                ),
                mime_type="video/mp4",
                bytes=4096,
                width=1920,
                height=1080,
                duration_ms=12_000,
                pending=self.pending,
            )

    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'public-video.sqlite3').as_posix()}"
        )
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        owner_id = uuid4()
        work_id = uuid4()
        relation_id = uuid4()
        dossier_id = uuid4()
        async with factory() as session:
            async with session.begin():
                session.add(
                    User(
                        id=owner_id,
                        email="video-owner@example.test",
                        password_hash="hash",
                        status=UserStatus.ACTIVE,
                    )
                )
                category = Category(code="VIDEO", name="Video", slug="video")
                session.add(category)
                await session.flush()
                dossier = Dossier(
                    id=dossier_id,
                    code="DOS-VIDEO-PUBLIC",
                    owner_user_id=owner_id,
                    category_id=category.id,
                    title="Welcome video",
                    summary="Approved public video",
                    current_version_no=1,
                    _status=DossierStatus.CERTIFICATE_ISSUED,
                )
                dossier_version = DossierVersion(
                    dossier_id=dossier.id,
                    version_no=1,
                    snapshot_json={"dossier": {"title": dossier.title}},
                    canonical_hash="9" * 64,
                    submitted_by=owner_id,
                )
                work = PublicWork(
                    id=work_id,
                    dossier_id=dossier.id,
                    owner_user_id=owner_id,
                    slug="welcome-video",
                    title="Welcome video",
                    short_description="Approved public video",
                    category_id=category.id,
                    publication_status=PublicationStatus.PUBLISHED,
                )
                video = MediaAsset(
                    id=video_id,
                    owner_user_id=owner_id,
                    cloudinary_public_id="private/owner/welcome-video",
                    cloudinary_version=1,
                    resource_type="video",
                    access_mode="authenticated",
                    original_filename="welcome.mp4",
                    mime_type="video/mp4",
                    bytes=4096,
                    status=MediaStatus.ACTIVE,
                    sha256=digest,
                    encryption_status=MediaEncryptionStatus.ENCRYPTED,
                    encryption_key_id=encrypted.key_id,
                    encryption_nonce=encrypted.nonce,
                    encryption_tag=encrypted.tag,
                    encrypted_object_public_id="private/encrypted-video.bin",
                    encrypted_bytes=len(encrypted.ciphertext),
                )
                session.add_all([dossier, dossier_version, work, video])
                await session.flush()
                session.add(
                    PublicWorkMedia(
                        id=relation_id,
                        public_work_id=work_id,
                        media_asset_id=video.id,
                        media_kind=PublicMediaKind.VIDEO,
                        sort_order=0,
                    )
                )

            dispatcher = RecordingDispatcher()
            service = PublicMediaService(
                session=session,
                audit=AuditService(session),
                dispatcher=dispatcher,
                payload_cipher=OutboxPayloadCipher.from_base64(
                    encoded_key=base64.b64encode(b"v" * 32).decode(),
                    key_id="video-test-v1",
                ),
            )
            configured = await service.configure_video(
                _principal(owner_id, "SUPER_ADMIN"),
                work_id,
                relation_id,
                PublicVideoPresentationInput(
                    poster_media_asset_id=None,
                    controls_preset=VideoControlsPreset.MINIMAL,
                    fit_mode=VideoFitMode.COVER,
                    quality_profile=VideoQualityProfile.DATA_SAVER,
                    max_width=640,
                    autoplay=True,
                    loop=True,
                    muted=True,
                ),
                request_id="video-presentation",
            )
            assert configured.derivative_status is DerivativeStatus.PENDING
            assert dispatcher.ids == [relation_id]
            pending_media = await service.list_public(work_id)
            assert len(pending_media) == 1
            assert pending_media[0].url == (
                f"/api/v1/public/works/{work_id}/media/{relation_id}"
            )
            assert pending_media[0].streaming_url is None

            configured.derivative_status = DerivativeStatus.FAILED
            configured.failure_code = "PROVIDER_UNAVAILABLE"
            await session.commit()
            retried = await service.configure_video(
                _principal(owner_id, "SUPER_ADMIN"),
                work_id,
                relation_id,
                PublicVideoPresentationInput(
                    poster_media_asset_id=None,
                    controls_preset=VideoControlsPreset.MINIMAL,
                    fit_mode=VideoFitMode.COVER,
                    quality_profile=VideoQualityProfile.DATA_SAVER,
                    max_width=640,
                    autoplay=True,
                    loop=True,
                    muted=True,
                ),
                request_id="video-presentation-retry",
            )
            assert retried.derivative_status is DerivativeStatus.PENDING
            assert retried.failure_code is None
            assert dispatcher.ids == [relation_id, relation_id]

            retried.derivative_status = DerivativeStatus.READY
            retried.derivative_url = (
                f"/api/v1/public/works/{work_id}/media/{relation_id}"
            )
            retried.failure_code = "PROVIDER_UNAVAILABLE"
            await session.commit()
            retried_legacy = await service.configure_video(
                _principal(owner_id, "SUPER_ADMIN"),
                work_id,
                relation_id,
                PublicVideoPresentationInput(
                    poster_media_asset_id=None,
                    controls_preset=VideoControlsPreset.MINIMAL,
                    fit_mode=VideoFitMode.COVER,
                    quality_profile=VideoQualityProfile.DATA_SAVER,
                    max_width=640,
                    autoplay=True,
                    loop=True,
                    muted=True,
                ),
                request_id="video-presentation-legacy-retry",
            )
            assert retried_legacy.derivative_status is DerivativeStatus.PENDING
            assert dispatcher.ids == [relation_id, relation_id, relation_id]
            retried_legacy.derivative_url = None
            await session.commit()

            video_gateway = VideoGateway()
            worker = PublicMediaWorker(
                session=session,
                gateway=cast(PublicDerivativeGateway, video_gateway),
                encryption_keyring=keyring,
                environment="local",
                payload_cipher=OutboxPayloadCipher.from_base64(
                    encoded_key=base64.b64encode(b"v" * 32).decode(),
                    key_id="video-test-v1",
                ),
                single_copy_storage_enabled=True,
            )
            with pytest.raises(PublicMediaValidationError, match="integrity"):
                await worker.process(relation_id)
            assert video_gateway.upload_count == 0
            assert configured.derivative_status is DerivativeStatus.FAILED
            assert configured.failure_code == "SOURCE_INTEGRITY_FAILED"
            video_gateway.corrupt = False
            await worker.process(relation_id)
            assert video_gateway.upload_count == 1

            relation = await session.get(PublicWorkMedia, relation_id)
            assert relation is not None
            assert relation.derivative_status is DerivativeStatus.READY
            assert relation.derivative_url is not None
            assert "private/owner/welcome-video" not in relation.derivative_url
            assert relation.derivative_mime_type == "video/mp4"
            public_video = (await service.list_public(work_id))[0]
            assert public_video.controls_preset is VideoControlsPreset.MINIMAL
            assert public_video.fit_mode is VideoFitMode.COVER
            assert public_video.autoplay is True
            assert public_video.muted is True
            assert public_video.streaming_url is not None
            assert public_video.streaming_url.endswith(".m3u8")
            assert "/sp_auto:maxres_720p/f_m3u8/" in public_video.streaming_url
            assert public_video.poster_url is not None
            assert public_video.poster_url.endswith(".webp")

            relation.poster_ready = True
            relation.poster_jpeg = b"\xff\xd8old frame\xff\xd9"
            await session.commit()
            await service.configure_video(
                _principal(owner_id, "SUPER_ADMIN"),
                work_id,
                relation_id,
                PublicVideoPresentationInput(
                    poster_media_asset_id=None,
                    poster_time_ms=8000,
                    controls_preset=VideoControlsPreset.MINIMAL,
                    fit_mode=VideoFitMode.COVER,
                    quality_profile=VideoQualityProfile.DATA_SAVER,
                    max_width=640,
                    autoplay=True,
                    loop=True,
                    muted=True,
                ),
                request_id="video-presentation-new-cover",
            )
            relation = await session.get(PublicWorkMedia, relation_id)
            assert relation is not None
            assert relation.poster_ready is False
            assert relation.poster_jpeg is None
            assert relation.derivative_status is DerivativeStatus.READY
            assert dispatcher.ids == [relation_id, relation_id, relation_id]
            changed_cover = (await service.list_public(work_id))[0]
            assert changed_cover.poster_url is not None
            assert "so_8" in changed_cover.poster_url

            # Earlier releases marked a source-backed 4K video READY even
            # though its public URL still pointed to the slow media proxy.
            relation.derivative_url = (
                f"/api/v1/public/works/{work_id}/media/{relation_id}"
            )
            relation.derivative_public_id = None
            await session.commit()
            relation.derivative_status = DerivativeStatus.PROCESSING
            work.thumbnail_media_id = relation.media_asset_id
            await session.commit()
            during_repair = await service.list_public(work_id)
            assert len(during_repair) == 1
            assert during_repair[0].url is not None
            assert during_repair[0].url.startswith("/api/v1/public/works/")
            assert during_repair[0].poster_url is None
            relation.derivative_status = DerivativeStatus.READY
            relation.poster_time_ms = 8000
            work.publication_status = PublicationStatus.DRAFT
            await session.commit()
            with (
                patch.object(
                    public_media_tasks, "get_session_factory", return_value=factory
                ),
                patch.object(
                    public_media_tasks.generate_public_media_derivative, "delay"
                ) as enqueue,
            ):
                await public_media_tasks._reconcile_pending()
                enqueue.assert_called_once_with(str(relation_id))
            with patch(
                "app.modules.public.media_service.extract_video_poster",
                new=AsyncMock(return_value=b"\xff\xd8small frame\xff\xd9"),
            ):
                await worker.process(relation_id)
            assert video_gateway.upload_count == 2
            relation = await session.get(PublicWorkMedia, relation_id)
            assert relation is not None
            assert relation.poster_ready is True
            assert work.publication_status is PublicationStatus.DRAFT
            assert (
                await session.scalar(
                    select(PublicWorkMedia.poster_jpeg).where(
                        PublicWorkMedia.id == relation_id
                    )
                )
                == b"\xff\xd8small frame\xff\xd9"
            )
            assert _thumbnail_url(relation) is not None
            assert relation.derivative_url is not None
            assert relation.derivative_url.startswith("https://res.cloudinary.com/")
            work.publication_status = PublicationStatus.PUBLISHED
            await session.commit()

            relation.derivative_url = (
                f"/api/v1/public/works/{work_id}/media/{relation_id}"
            )
            relation.derivative_status = DerivativeStatus.PROCESSING
            await session.commit()
            thumbnails = await PublicWorkRepository(session)._ready_thumbnails((work,))
            assert thumbnails[work_id].id == relation_id

            relation.derivative_url = (
                f"/api/v1/public/works/{work_id}/media/{relation_id}"
            )
            relation.derivative_public_id = None
            relation.poster_ready = False
            relation.poster_jpeg = None
            await session.commit()
            with patch(
                "app.modules.public.media_service.extract_video_poster",
                new=AsyncMock(side_effect=HTTPException(status_code=503)),
            ) as extract:
                await worker.process(relation_id)
                extract.assert_awaited_once()
            assert relation.failure_code == "POSTER_UNAVAILABLE"
            assert relation.poster_ready is False
            relation.poster_ready = True
            relation.poster_jpeg = b"\xff\xd8small frame\xff\xd9"
            await session.commit()
            video_gateway.reject = True
            with pytest.raises(MediaProviderUnavailableError):
                await worker.process(relation_id)
            assert relation.derivative_status is DerivativeStatus.READY
            assert relation.derivative_url.startswith("/api/v1/public/works/")
            assert relation.failure_code == "PROVIDER_UNAVAILABLE"
            video_gateway.reject = False
            video_gateway.reject_as_bad_request = True
            with pytest.raises(MediaProviderRejectedError):
                await worker.process(relation_id)
            assert relation.failure_code == "PROVIDER_REJECTED"
            with (
                patch.object(
                    public_media_tasks, "get_session_factory", return_value=factory
                ),
                patch.object(
                    public_media_tasks.generate_public_media_derivative, "delay"
                ) as enqueue,
            ):
                await public_media_tasks._reconcile_pending()
                enqueue.assert_not_called()
            relation.attempt_count = 1
            relation.updated_at = datetime.now(UTC) - timedelta(hours=2)
            await session.commit()
            with (
                patch.object(
                    public_media_tasks, "get_session_factory", return_value=factory
                ),
                patch.object(
                    public_media_tasks.generate_public_media_derivative, "delay"
                ) as enqueue,
            ):
                await public_media_tasks._reconcile_pending()
                enqueue.assert_called_once_with(str(relation_id))
            video_gateway.reject_as_bad_request = False
            video_gateway.pending = True
            relation.derivative_status = DerivativeStatus.PENDING
            relation.derivative_url = None
            relation.derivative_public_id = None
            await session.commit()
            await worker.process(relation_id)
            assert relation.derivative_status is DerivativeStatus.PROCESSING
            assert video_gateway.upload_count == 5
            processing_media = await service.list_public(work_id)
            assert len(processing_media) == 1
            assert processing_media[0].url == (
                f"/api/v1/public/works/{work_id}/media/{relation_id}"
            )
            with (
                patch.object(
                    public_media_tasks, "get_session_factory", return_value=factory
                ),
                patch.object(
                    public_media_tasks.generate_public_media_derivative, "delay"
                ) as enqueue,
            ):
                await public_media_tasks._reconcile_pending()
                enqueue.assert_called_once_with(str(relation_id))
            await worker.process(relation_id)
            assert relation.derivative_status is DerivativeStatus.PROCESSING
            video_gateway.ready = True
            await worker.process(relation_id)
            relation = await session.get(PublicWorkMedia, relation_id)
            assert relation is not None
            assert relation.derivative_status is DerivativeStatus.READY
            assert video_gateway.upload_count == 5
            ready_video = (await service.list_public(work_id))[0]
            assert ready_video.url == relation.derivative_url
            assert ready_video.streaming_url is not None
            assert "/sp_auto:maxres_720p/f_m3u8/" in ready_video.streaming_url
            assert "/c_limit," not in ready_video.streaming_url
            assert ready_video.poster_url is not None
            assert "/c_limit," not in ready_video.poster_url
            cover_image = MediaAsset(
                owner_user_id=owner_id,
                cloudinary_public_id="private/owner/alternate-cover",
                resource_type="image",
                access_mode="authenticated",
                original_filename="alternate.jpg",
                mime_type="image/jpeg",
                bytes=1024,
                status=MediaStatus.ACTIVE,
            )
            session.add(cover_image)
            await session.flush()
            session.add(
                PublicWorkMedia(
                    public_work_id=work_id,
                    media_asset_id=cover_image.id,
                    media_kind=PublicMediaKind.IMAGE,
                    sort_order=0,
                    derivative_status=DerivativeStatus.READY,
                    derivative_url="https://res.cloudinary.com/demo/image/upload/alternate.jpg",
                )
            )
            work.thumbnail_media_id = video_id
            await session.commit()
            selected = await PublicWorkRepository(session)._ready_thumbnails((work,))
            assert selected[work_id].id == relation_id
            relation.derivative_status = DerivativeStatus.PROCESSING
            relation.derivative_public_id = None
            relation.derivative_url = None
            relation.attempt_count = 1
            relation.updated_at = datetime.now(UTC) - timedelta(hours=2)
            await session.commit()
            with (
                patch.object(
                    public_media_tasks, "get_session_factory", return_value=factory
                ),
                patch.object(
                    public_media_tasks.generate_public_media_derivative, "delay"
                ) as enqueue,
            ):
                await public_media_tasks._reconcile_pending()
                enqueue.assert_called_once_with(str(relation_id))
        await engine.dispose()

    asyncio.run(exercise())


def test_publication_media_uses_the_certificate_source_version(tmp_path: Path) -> None:
    async def exercise() -> None:
        database_path = (tmp_path / "signed-source-media.sqlite3").as_posix()
        engine = create_async_engine(f"sqlite+aiosqlite:///{database_path}")
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        owner_id = uuid4()
        work_id = uuid4()
        category_id = uuid4()
        dossier_id = uuid4()
        signed_version_id = uuid4()
        later_version_id = uuid4()
        certificate_id = uuid4()
        signed_asset_id = uuid4()
        later_asset_id = uuid4()
        async with factory() as session:
            async with session.begin():
                user = User(
                    id=owner_id,
                    email="signed-source@example.test",
                    password_hash="hash",
                    status=UserStatus.ACTIVE,
                )
                category = Category(
                    id=category_id, code="SIGNED_SOURCE", name="Signed source"
                )
                dossier = Dossier(
                    id=dossier_id,
                    code="DOS-SIGNED-SOURCE",
                    owner_user_id=owner_id,
                    category_id=category.id,
                    title="Signed source work",
                    summary="The first version is the certified version.",
                    current_version_no=2,
                    _status=DossierStatus.CERTIFICATE_ISSUED,
                )
                signed_version = DossierVersion(
                    id=signed_version_id,
                    dossier_id=dossier.id,
                    version_no=1,
                    snapshot_json={"dossier": {"title": dossier.title}},
                    canonical_hash="1" * 64,
                    submitted_by=owner_id,
                )
                later_version = DossierVersion(
                    id=later_version_id,
                    dossier_id=dossier.id,
                    version_no=2,
                    snapshot_json={"dossier": {"title": "Later draft"}},
                    canonical_hash="2" * 64,
                    submitted_by=owner_id,
                )
                certificate = Certificate(
                    id=certificate_id,
                    certificate_number="CNS-2026-SIGNED-SOURCE",
                    dossier_id=dossier.id,
                    current_version_no=1,
                    issued_at=datetime(2026, 9, 14, tzinfo=UTC),
                    public_token_hash="3" * 64,
                    qr_payload="https://example.test/verify/signed-source",
                )
                certificate_version = CertificateVersion(
                    certificate_id=certificate.id,
                    version_no=1,
                    dossier_version_id=signed_version.id,
                    metadata_json={"certificateNumber": certificate.certificate_number},
                    metadata_hash="4" * 64,
                )
                signed_asset = MediaAsset(
                    id=signed_asset_id,
                    owner_user_id=owner_id,
                    cloudinary_public_id="private/signed/source-video",
                    resource_type="video",
                    access_mode="authenticated",
                    original_filename="signed-source.mp4",
                    mime_type="video/mp4",
                    bytes=35 * 1024 * 1024,
                    status=MediaStatus.ACTIVE,
                )
                later_asset = MediaAsset(
                    id=later_asset_id,
                    owner_user_id=owner_id,
                    cloudinary_public_id="private/later/source-video",
                    resource_type="video",
                    access_mode="authenticated",
                    original_filename="later-source.mp4",
                    mime_type="video/mp4",
                    bytes=1024,
                    status=MediaStatus.ACTIVE,
                )
                session.add_all(
                    [
                        user,
                        category,
                        dossier,
                        signed_version,
                        later_version,
                        certificate,
                        certificate_version,
                        signed_asset,
                        later_asset,
                        DossierEvidence(
                            dossier_id=dossier.id,
                            dossier_version_id=signed_version.id,
                            media_asset_id=signed_asset_id,
                            evidence_type="VIDEO",
                            evidence_role="PRIMARY_WORK",
                            access_scope=EvidenceVisibility.PUBLIC_PREVIEW,
                            title="Signed source video",
                        ),
                        DossierEvidence(
                            dossier_id=dossier.id,
                            dossier_version_id=later_version.id,
                            media_asset_id=later_asset_id,
                            evidence_type="VIDEO",
                            evidence_role="PRIMARY_WORK",
                            access_scope=EvidenceVisibility.PUBLIC_PREVIEW,
                            title="Later source video",
                        ),
                        PublicWork(
                            id=work_id,
                            dossier_id=dossier.id,
                            certificate_id=certificate.id,
                            owner_user_id=owner_id,
                            slug="signed-source-work",
                            title=dossier.title,
                            short_description=dossier.summary,
                            category_id=category.id,
                        ),
                    ]
                )

            service = PublicMediaService(
                session=session,
                audit=AuditService(session),
                dispatcher=RecordingDispatcher(),
                payload_cipher=OutboxPayloadCipher.from_base64(
                    encoded_key=base64.b64encode(b"s" * 32).decode(),
                    key_id="signed-source-test-v1",
                ),
            )
            admin = _principal(owner_id, "SUPER_ADMIN")
            candidates = await service.list_admin_candidates(admin, work_id)
            assert tuple(item.media_asset_id for item in candidates) == (
                signed_asset_id,
            )
            assert candidates[0].bytes == 35 * 1024 * 1024

            with pytest.raises(PublicMediaValidationError):
                await service.attach(
                    admin,
                    work_id,
                    PublicMediaInput(later_asset_id, 0, "Wrong version", None),
                    request_id="reject-later-version",
                )
            attached = await service.attach(
                admin,
                work_id,
                PublicMediaInput(signed_asset_id, 0, "Signed source", None),
                request_id="attach-signed-source",
            )
            attached_id = attached.id
            async with session.begin():
                signed_asset.sha256 = "a" * 64
                signed_asset.encryption_status = MediaEncryptionStatus.NOT_REQUIRED
                relation = await session.get(PublicWorkMedia, attached_id)
                assert relation is not None
                relation.derivative_status = DerivativeStatus.READY
                work = await session.get(PublicWork, work_id)
                assert work is not None
                work.publication_status = PublicationStatus.PUBLISHED
                work.published_at = datetime.now(UTC)
                work.visibility = PublicWorkVisibility.PUBLIC
            provider = MagicMock(spec=CloudinaryMediaGateway)
            provider.create_signed_delivery_url.return_value = (
                "https://example.test/temporary"
            )
            delivery = PublicMediaDeliveryService(session, provider, None)
            prepare = AsyncMock(wraps=delivery._prepare_response)  # noqa: SLF001
            new_width = 640 if relation.video_max_width != 640 else 1280

            async def replace_profile(*args: object, **kwargs: object) -> Response:
                response: Response = await prepare(*args, **kwargs)
                assert response.status_code == 307
                async with factory.begin() as writer:
                    updated = await writer.get(PublicWorkMedia, attached_id)
                    assert updated is not None
                    updated.video_max_width = new_width
                return response

            with patch.object(
                delivery, "_prepare_response", side_effect=replace_profile
            ):
                with pytest.raises(PublicWorkNotFoundError):
                    await delivery.deliver(work_id, attached_id, None, "bytes=0-99")
            assert relation.video_max_width == new_width
            provider.create_signed_delivery_url.assert_called_once()
            provider.create_signed_delivery_url.reset_mock()
            assert (
                await delivery.deliver(work_id, attached_id, None, None)
            ).status_code == 307
            assert (
                f"w_{new_width},"
                in provider.create_signed_delivery_url.call_args.kwargs[
                    "transformation"
                ]
            )
            async with session.begin():
                work.visibility = PublicWorkVisibility.PRIVATE
            with pytest.raises(PublicWorkNotFoundError):
                await delivery.deliver(work_id, attached_id, None, None)
            assert (
                await delivery.deliver(work_id, attached_id, admin, None)
            ).status_code == 307
            async with session.begin():
                work = await session.get(PublicWork, work_id)
                reloaded_certificate = await session.get(Certificate, certificate_id)
                assert work is not None and reloaded_certificate is not None
                work.visibility = PublicWorkVisibility.PUBLIC
                reloaded_certificate.status = CertificateStatus.REVOKED
            with pytest.raises(PublicWorkNotFoundError):
                await delivery.deliver(work_id, attached_id, None, None)
            async with session.begin():
                reloaded_certificate = await session.get(Certificate, certificate_id)
                assert reloaded_certificate is not None
                reloaded_certificate.status = CertificateStatus.ACTIVE
                reloaded_certificate.current_version_no = 2
            # Missing certified version must not fall back to the mutable dossier.
            with pytest.raises(PublicWorkNotFoundError):
                await delivery.deliver(work_id, attached_id, None, None)
            assert provider.create_signed_delivery_url.call_count == 2
        await engine.dispose()

    asyncio.run(exercise())
