import asyncio
from datetime import UTC, datetime
from pathlib import Path
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock, patch
from uuid import uuid4

import pytest
from fastapi import HTTPException
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

import app.main  # noqa: F401 - register foreign-key targets for publication fixtures
from app.db.base import Base
from app.modules.blockchain.models import CertificateStatus
from app.modules.dossiers.models import Category
from app.modules.historical_nominations.models import (
    HistoricalArchiveStatus,
    HistoricalMediaKind,
    HistoricalMediaLink,
    HistoricalNomination,
    HistoricalSourceKind,
    HistoricalSubjectType,
)
from app.modules.media.models import MediaAsset, MediaEncryptionStatus, MediaStatus
from app.modules.public.errors import PublicWorkNotFoundError
from app.modules.public.media_delivery import (
    PublicMediaDeliveryService,
    content_response,
)
from app.modules.public.models import (
    DerivativeStatus,
    PublicationStatus,
    PublicMediaKind,
    PublicWork,
    PublicWorkMedia,
    PublicWorkVisibility,
    VideoQualityProfile,
)


@pytest.mark.parametrize(
    "change",
    [
        "public",
        "unlisted",
        "private",
        "hidden",
        "deleted",
        "consent",
        "detached",
        "rejected",
        "quarantined",
    ],
)
def test_cover_rechecks_publication_after_read(tmp_path: Path, change: str) -> None:
    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'cover.db').as_posix()}"
        )
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        owner = uuid4()
        category = Category(id=uuid4(), code="ART", name="Art", slug="art")
        record = HistoricalNomination(
            id=uuid4(),
            code="HIST-COVER",
            subject_type=HistoricalSubjectType.PERSON,
            subject_name="Demo",
            title="Demo",
            source_kind=HistoricalSourceKind.ARCHIVE,
            created_by_user_id=owner,
        )
        asset = MediaAsset(
            id=uuid4(),
            owner_user_id=owner,
            cloudinary_public_id="synthetic/cover",
            resource_type="image",
            access_mode="authenticated",
            original_filename="cover.jpg",
            mime_type="image/jpeg",
            bytes=1024,
            status=MediaStatus.ACTIVE,
            encryption_status=MediaEncryptionStatus.NOT_REQUIRED,
        )
        consent = HistoricalMediaLink(
            nomination_id=record.id,
            media_asset_id=asset.id,
            media_kind=HistoricalMediaKind.PHOTO,
            display_order=0,
            public_candidate=True,
            attached_by_user_id=owner,
        )
        work = PublicWork(
            id=uuid4(),
            owner_user_id=owner,
            historical_nomination_id=record.id,
            category_id=category.id,
            thumbnail_media_id=asset.id,
            slug="cover",
            title="Demo",
            short_description="Demo",
            publication_status=PublicationStatus.PUBLISHED,
            visibility=PublicWorkVisibility.PUBLIC,
            published_at=datetime.now(UTC),
        )
        relation = PublicWorkMedia(
            id=uuid4(),
            public_work_id=work.id,
            media_asset_id=asset.id,
            media_kind=PublicMediaKind.IMAGE,
            sort_order=0,
            derivative_status=DerivativeStatus.READY,
            derivative_url="https://example.invalid/cover.jpg",
        )
        async with factory.begin() as writer:
            writer.add_all([category, record, asset, consent, work, relation])

        async def read(*args: object) -> bytes:
            async with factory.begin() as writer:
                if change == "detached":
                    await writer.delete(relation)
                elif change == "consent":
                    writer.add(consent)
                    consent.public_candidate = False
                elif change in {"rejected", "quarantined"}:
                    writer.add(asset)
                    asset.status = MediaStatus[change.upper()]
                elif change == "deleted":
                    writer.add(asset)
                    asset.deleted_at = datetime.now(UTC)
                elif change == "hidden":
                    writer.add(work)
                    work.publication_status = PublicationStatus.HIDDEN
                else:
                    writer.add(work)
                    work.visibility = PublicWorkVisibility[change.upper()]
            return b"source"

        try:
            async with factory() as session:
                with (
                    patch(
                        "app.modules.public.media_delivery.read_retained_content",
                        side_effect=read,
                    ) as reader,
                    patch(
                        "app.modules.public.media_delivery.crop_cover",
                        return_value=b"cover",
                    ),
                ):
                    service = PublicMediaDeliveryService(session, MagicMock(), None)
                    if change in {"public", "unlisted"}:
                        response = await service.deliver(
                            work.id, relation.id, None, None, cover=True
                        )
                        assert response.body == b"cover"
                    else:
                        with pytest.raises(PublicWorkNotFoundError):
                            await service.deliver(
                                work.id, relation.id, None, None, cover=True
                            )
                    reader.assert_awaited_once()
        finally:
            await engine.dispose()

    asyncio.run(exercise())


@pytest.mark.parametrize("blocked", [None, "private", "unapproved", "document"])
def test_historical_cover_delivery_requires_publication_and_consent(
    blocked: str | None,
) -> None:
    async def exercise() -> None:
        work_id, media_id = uuid4(), uuid4()
        work = SimpleNamespace(
            historical_nomination_id=uuid4(),
            thumbnail_media_id=media_id,
            publication_status=PublicationStatus.PUBLISHED,
            published_at=datetime.now(UTC),
            visibility=(
                PublicWorkVisibility.PRIVATE
                if blocked == "private"
                else PublicWorkVisibility.PUBLIC
            ),
        )
        relation = SimpleNamespace(
            public_work_id=work_id,
            derivative_status=DerivativeStatus.READY,
        )
        asset = SimpleNamespace(
            id=media_id,
            status=MediaStatus.ACTIVE,
            deleted_at=None,
            access_mode="authenticated",
            encryption_status=MediaEncryptionStatus.ENCRYPTED,
            mime_type="application/pdf" if blocked == "document" else "image/png",
            sha256=None,
        )
        session = MagicMock()
        with (
            patch("app.modules.public.media_delivery.PublicMediaRepository") as media,
            patch("app.modules.public.media_delivery.PublicWorkRepository") as catalog,
            patch(
                "app.modules.public.media_delivery.read_retained_content",
                new=AsyncMock(return_value=b"private pixels"),
            ) as reader,
            patch("app.modules.public.media_delivery.crop_cover", return_value=b"jpeg"),
        ):
            media.return_value.get_relation_with_asset = AsyncMock(
                return_value=(relation, asset)
            )
            media.return_value.is_source_evidence_asset = AsyncMock(
                return_value=blocked != "unapproved"
            )
            catalog.return_value.get_publication_context = AsyncMock(
                return_value=SimpleNamespace(
                    work=work,
                    certificate=None,
                    category=SimpleNamespace(is_active=True),
                    historical_nomination=SimpleNamespace(
                        archive_status=HistoricalArchiveStatus.ACTIVE, deleted_at=None
                    ),
                )
            )
            service = PublicMediaDeliveryService(session, MagicMock(), None)
            if blocked is not None:
                with pytest.raises(PublicWorkNotFoundError):
                    await service.deliver(work_id, uuid4(), None, None, cover=True)
                reader.assert_not_awaited()
                return
            response = await service.deliver(
                work_id,
                uuid4(),
                None,
                None,
                cover=True,
                cover_x=50,
                cover_y=50,
                cover_zoom=100,
            )
            assert response.body == b"jpeg"

    asyncio.run(exercise())


@pytest.mark.parametrize(
    ("requested", "expected", "header"),
    [
        ("bytes=1-3", b"bcd", "bytes 1-3/6"),
        ("bytes=3-", b"def", "bytes 3-5/6"),
        ("bytes=-2", b"ef", "bytes 4-5/6"),
        ("bytes=0-99", b"abcdef", "bytes 0-5/6"),
    ],
)
def test_legacy_video_seeking(requested: str, expected: bytes, header: str) -> None:
    response = content_response(b"abcdef", "video/mp4", requested)
    assert response.status_code == 206
    assert response.body == expected
    assert response.headers["content-range"] == header
    assert response.headers["cache-control"] == "private, no-store"


def test_large_video_open_range_returns_a_bounded_chunk() -> None:
    content = b"a" * (3 * 1024 * 1024)
    response = content_response(content, "video/mp4", "bytes=0-")
    assert response.status_code == 206
    assert len(response.body) == 2 * 1024 * 1024
    assert (
        response.headers["content-range"]
        == f"bytes 0-{2 * 1024 * 1024 - 1}/{len(content)}"
    )

    tail = content_response(content, "video/mp4", f"bytes={len(content) - 8}-")
    assert tail.status_code == 206
    assert tail.body == b"a" * 8


@pytest.mark.parametrize(
    "requested", ["bytes=9-", "bytes=-0", "bytes=2-1", "bytes=0-1,3-4", "invalid"]
)
def test_invalid_range(requested: str) -> None:
    with pytest.raises(HTTPException) as error:
        content_response(b"abcdef", "video/mp4", requested)
    assert error.value.status_code == 416


@pytest.mark.parametrize(
    "derivative_status",
    [DerivativeStatus.READY, DerivativeStatus.PENDING, DerivativeStatus.PROCESSING],
)
def test_encrypted_video_poster_delivers_real_frame_without_upload(
    derivative_status: DerivativeStatus,
) -> None:
    async def exercise() -> None:
        work_id, dossier_id = uuid4(), uuid4()
        work = SimpleNamespace(
            dossier_id=dossier_id,
            historical_nomination_id=None,
            publication_status=PublicationStatus.PUBLISHED,
            published_at=datetime.now(UTC),
            visibility=PublicWorkVisibility.PUBLIC,
        )
        relation = SimpleNamespace(
            public_work_id=work_id,
            derivative_status=derivative_status,
            poster_ready=False,
            duration_ms=None,
        )
        asset = SimpleNamespace(
            id=uuid4(),
            sha256=uuid4().hex,
            cloudinary_public_id="demo/encrypted",
            resource_type="video",
            duration_ms=None,
            status=MediaStatus.ACTIVE,
            deleted_at=None,
            access_mode="authenticated",
            encryption_status=MediaEncryptionStatus.ENCRYPTED,
            mime_type="video/mp4",
        )
        session = MagicMock()
        session.begin.return_value.__aenter__ = AsyncMock()
        session.begin.return_value.__aexit__ = AsyncMock(return_value=False)
        gateway = MagicMock()
        retained_video = b"decrypted retained video"
        jpeg_frame = b"\xff\xd8real video frame\xff\xd9"
        with (
            patch("app.modules.public.media_delivery.PublicMediaRepository") as media,
            patch("app.modules.public.media_delivery.PublicWorkRepository") as catalog,
            patch(
                "app.modules.public.media_delivery.read_retained_content",
                new=AsyncMock(return_value=retained_video),
            ) as reader,
            patch(
                "app.modules.public.media_delivery.extract_video_poster",
                new=AsyncMock(return_value=jpeg_frame),
                create=True,
            ),
        ):
            media.return_value.get_relation_with_asset = AsyncMock(
                return_value=(relation, asset)
            )
            media.return_value.is_source_evidence_asset = AsyncMock(return_value=True)
            catalog.return_value.get_publication_context = AsyncMock(
                return_value=SimpleNamespace(
                    work=work,
                    category=SimpleNamespace(is_active=True),
                    certificate=SimpleNamespace(
                        status=CertificateStatus.ACTIVE,
                        dossier_id=dossier_id,
                        expires_at=None,
                    ),
                )
            )
            response = await PublicMediaDeliveryService(session, gateway, None).deliver(
                work_id, uuid4(), None, None, poster=True
            )
            assert response.status_code == 200
            assert response.headers["content-type"] == "image/jpeg"
            assert response.body == jpeg_frame
            assert response.headers["cache-control"] == "private, no-store"
            assert gateway.mock_calls == []
            relation.poster_ready = True
            media.return_value.get_poster_jpeg = AsyncMock(return_value=jpeg_frame)
            cached = await PublicMediaDeliveryService(session, gateway, None).deliver(
                work_id, uuid4(), None, None, poster=True
            )
            assert cached.body == jpeg_frame
            assert cached.headers["cache-control"] == "private, no-store"
            assert reader.await_count == 1
            relation.poster_ready = False
            relation.derivative_status = DerivativeStatus.READY
            relation.derivative_url = (
                "https://res.cloudinary.com/demo/video/upload/"
                "c_limit,w_640,q_auto:eco,vc_auto,f_mp4/public-video.mp4"
            )
            preview = await PublicMediaDeliveryService(session, gateway, None).deliver(
                work_id, uuid4(), None, None, poster=True, poster_time_ms=8000
            )
            assert preview.status_code == 307
            assert preview.headers["cache-control"] == "private, no-store"
            assert preview.headers["location"] == (
                "https://res.cloudinary.com/demo/video/upload/"
                "so_8,c_limit,w_960,q_auto/public-video.jpg"
            )
            assert reader.await_count == 1
            for requested in ("bytes=0-2", "bytes=3-5"):
                seek = await PublicMediaDeliveryService(session, gateway, None).deliver(
                    work_id, uuid4(), None, requested
                )
                assert seek.status_code == 206
            assert reader.await_count == 1
            context = catalog.return_value.get_publication_context.return_value
            context.certificate.status = CertificateStatus.REVOKED
            with pytest.raises(PublicWorkNotFoundError):
                await PublicMediaDeliveryService(session, gateway, None).deliver(
                    work_id, uuid4(), None, "bytes=0-2"
                )
            assert reader.await_count == 1

    asyncio.run(exercise())


@pytest.mark.parametrize(
    ("poster", "change"),
    [
        (False, "provider"),
        (False, "resource"),
        (False, "width"),
        (False, "quality"),
        (True, "url"),
        (True, "processing"),
        (True, "frame"),
        (True, "stored"),
        (True, "duration"),
        (True, "stable"),
        (False, "stable"),
    ],
)
def test_redirect_matches_refreshed_media(poster: bool, change: str) -> None:
    async def exercise() -> None:
        asset = MediaAsset(
            id=uuid4(),
            mime_type="video/mp4",
            resource_type="video",
            cloudinary_public_id="demo/first",
            encryption_status=MediaEncryptionStatus.LEGACY_UNENCRYPTED,
            sha256="a" * 64,
        )
        relation = PublicWorkMedia(
            derivative_status=DerivativeStatus.READY,
            derivative_url="https://res.cloudinary.com/demo/video/upload/first.mp4",
            video_max_width=1280,
            video_quality_profile=VideoQualityProfile.BALANCED,
            poster_ready=False,
            duration_ms=8000,
        )
        gateway = MagicMock()
        gateway.create_signed_delivery_url.return_value = "https://example.invalid/demo"
        service = PublicMediaDeliveryService(MagicMock(), gateway, None)

        def lookup(
            *args: object, refresh: bool = False, **kwargs: object
        ) -> tuple[PublicWorkMedia, MediaAsset]:
            # populate_existing updates the same two ORM objects in place.
            if refresh:
                if change == "provider":
                    asset.cloudinary_public_id = "demo/second"
                elif change == "resource":
                    asset.resource_type = "raw"
                elif change == "width":
                    relation.video_max_width = 640
                elif change == "quality":
                    relation.video_quality_profile = VideoQualityProfile.DATA_SAVER
                elif change == "url":
                    relation.derivative_url = None
                elif change == "processing":
                    relation.derivative_status = DerivativeStatus.PROCESSING
                elif change == "frame":
                    relation.poster_time_ms = 4000
                elif change == "stored":
                    relation.poster_ready = True
                elif change == "duration":
                    relation.duration_ms = 4000
            return relation, asset

        with patch.object(
            service, "_authorized_media", side_effect=lookup
        ) as authorize:
            delivery = service.deliver(uuid4(), uuid4(), None, None, poster=poster)
            if change == "stable":
                response = await delivery
                assert response.status_code == 307
                assert response.headers["cache-control"] == "private, no-store"
            else:
                with pytest.raises(PublicWorkNotFoundError):
                    await delivery
            assert authorize.await_count == 2
            assert gateway.create_signed_delivery_url.call_count == (0 if poster else 1)

    asyncio.run(exercise())


@pytest.mark.parametrize(
    "blocked",
    [
        None,
        "hidden",
        "private",
        "revoked",
        "category",
        "source",
        "deleted",
        "unattached",
    ],
)
def test_public_delivery_checks_policy_before_provider_access(
    blocked: str | None,
) -> None:
    async def exercise() -> None:
        work_id, dossier_id = uuid4(), uuid4()
        work = SimpleNamespace(
            dossier_id=dossier_id,
            historical_nomination_id=None,
            publication_status=PublicationStatus.PUBLISHED,
            published_at=datetime.now(UTC),
            visibility=PublicWorkVisibility.PUBLIC,
        )
        certificate = SimpleNamespace(
            status=CertificateStatus.ACTIVE, dossier_id=dossier_id, expires_at=None
        )
        category = SimpleNamespace(is_active=True)
        relation = SimpleNamespace(
            public_work_id=work_id,
            derivative_status=DerivativeStatus.READY,
            video_max_width=1280,
            video_quality_profile=VideoQualityProfile.BALANCED,
        )
        asset = SimpleNamespace(
            id=uuid4(),
            status=MediaStatus.ACTIVE,
            deleted_at=None,
            access_mode="authenticated",
            encryption_status=MediaEncryptionStatus.LEGACY_UNENCRYPTED,
            mime_type="video/mp4",
            sha256="a" * 64,
            cloudinary_public_id="protected/original",
            resource_type="video",
        )
        if blocked == "hidden":
            work.publication_status = PublicationStatus.DRAFT
        elif blocked == "private":
            work.visibility = PublicWorkVisibility.PRIVATE
        elif blocked == "revoked":
            certificate.status = CertificateStatus.REVOKED
        elif blocked == "category":
            category.is_active = False
        elif blocked == "deleted":
            asset.deleted_at = datetime.now(UTC)
        elif blocked == "unattached":
            relation.public_work_id = uuid4()
        session = MagicMock()
        session.begin.return_value.__aenter__ = AsyncMock()
        session.begin.return_value.__aexit__ = AsyncMock(return_value=False)
        gateway = MagicMock()
        gateway.create_signed_delivery_url.return_value = (
            "https://example.test/temporary"
        )
        with (
            patch("app.modules.public.media_delivery.PublicMediaRepository") as media,
            patch("app.modules.public.media_delivery.PublicWorkRepository") as catalog,
        ):
            media.return_value.get_relation_with_asset = AsyncMock(
                return_value=(relation, asset)
            )
            media.return_value.is_source_evidence_asset = AsyncMock(
                return_value=blocked != "source"
            )
            catalog.return_value.get_publication_context = AsyncMock(
                return_value=SimpleNamespace(
                    work=work, certificate=certificate, category=category
                )
            )
            service = PublicMediaDeliveryService(session, gateway, None)
            if blocked:
                with pytest.raises(PublicWorkNotFoundError):
                    await service.deliver(work_id, uuid4(), None, None)
                gateway.create_signed_delivery_url.assert_not_called()
            else:
                response = await service.deliver(work_id, uuid4(), None, None)
                assert response.status_code == 307
                assert (
                    gateway.create_signed_delivery_url.call_args.kwargs["public_id"]
                    == "protected/original"
                )
                assert (
                    "q_auto:good"
                    in gateway.create_signed_delivery_url.call_args.kwargs[
                        "transformation"
                    ]
                )

    asyncio.run(exercise())
