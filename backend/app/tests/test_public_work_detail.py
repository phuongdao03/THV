import asyncio
from collections.abc import AsyncIterator
from datetime import UTC, datetime
from pathlib import Path
from unittest.mock import patch
from uuid import uuid4

import httpx
import pytest
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.db.base import Base
from app.main import create_application
from app.modules.dossiers.models import Category
from app.modules.media.models import MediaAsset, MediaStatus
from app.modules.public.dependencies import enforce_public_rate_limit
from app.modules.public.detail_service import PublicWorkDetailService
from app.modules.public.models import (
    DerivativeStatus,
    PublicationStatus,
    PublicMediaKind,
    PublicWork,
    PublicWorkMedia,
    PublicWorkSlugHistory,
    PublicWorkVisibility,
)
from app.modules.public.publication_dependencies import get_public_work_detail_service
from app.modules.public.schemas import PublicWorkDetailProjectionData


class MemoryCache:
    def __init__(self) -> None:
        self.values: dict[str, str] = {}

    async def get(self, key: str) -> str | None:
        return self.values.get(key)

    async def set(self, key: str, value: str) -> None:
        self.values[key] = value


NOW = datetime(2026, 7, 31, tzinfo=UTC)


def test_public_detail_visibility_slug_history_and_allowlist(tmp_path: Path) -> None:
    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'detail.sqlite3').as_posix()}"
        )
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        category_id = uuid4()
        public_id = uuid4()
        media_id = uuid4()
        related_id = uuid4()
        related_media_id = uuid4()
        related_media_relation_id = uuid4()
        async with factory() as session:
            async with session.begin():
                session.add(
                    Category(
                        id=category_id,
                        code="DETAIL",
                        name="Detail",
                        slug="detail",
                    )
                )
                session.add_all(
                    [
                        PublicWork(
                            id=public_id,
                            dossier_id=uuid4(),
                            owner_user_id=uuid4(),
                            slug="public-work",
                            title="Public work",
                            short_description="Public description",
                            category_id=category_id,
                            thumbnail_media_id=media_id,
                            publication_status=PublicationStatus.PUBLISHED,
                            visibility=PublicWorkVisibility.PUBLIC,
                            published_at=NOW,
                        ),
                        PublicWork(
                            dossier_id=uuid4(),
                            owner_user_id=uuid4(),
                            slug="suspended-work",
                            title="Suspended work",
                            short_description="Must not leak",
                            category_id=category_id,
                            publication_status=PublicationStatus.SUSPENDED,
                            visibility=PublicWorkVisibility.PUBLIC,
                            published_at=NOW,
                        ),
                        PublicWork(
                            dossier_id=uuid4(),
                            owner_user_id=uuid4(),
                            slug="hidden-work",
                            title="Hidden work",
                            short_description="Must not leak",
                            category_id=category_id,
                            publication_status=PublicationStatus.HIDDEN,
                            visibility=PublicWorkVisibility.PUBLIC,
                            published_at=NOW,
                        ),
                        PublicWork(
                            id=related_id,
                            dossier_id=uuid4(),
                            owner_user_id=uuid4(),
                            slug="related-public-work",
                            title="Related public work",
                            short_description="Related description",
                            category_id=category_id,
                            thumbnail_media_id=related_media_id,
                            publication_status=PublicationStatus.PUBLISHED,
                            visibility=PublicWorkVisibility.PUBLIC,
                            published_at=NOW,
                        ),
                        PublicWork(
                            dossier_id=uuid4(),
                            owner_user_id=uuid4(),
                            slug="unlisted-work",
                            title="Unlisted work",
                            short_description="Direct link description",
                            category_id=category_id,
                            publication_status=PublicationStatus.PUBLISHED,
                            visibility=PublicWorkVisibility.UNLISTED,
                            published_at=NOW,
                        ),
                        PublicWork(
                            dossier_id=uuid4(),
                            owner_user_id=uuid4(),
                            slug="private-work",
                            title="Private work",
                            short_description="Must not leak",
                            category_id=category_id,
                            publication_status=PublicationStatus.PUBLISHED,
                            visibility=PublicWorkVisibility.PRIVATE,
                            published_at=NOW,
                        ),
                    ]
                )
                session.add_all(
                    [
                        MediaAsset(
                            id=media_id,
                            owner_user_id=uuid4(),
                            cloudinary_public_id="private/owner/source-object-key",
                            cloudinary_version=1,
                            resource_type="image",
                            access_mode="authenticated",
                            original_filename="source.png",
                            mime_type="image/png",
                            bytes=1024,
                            width=800,
                            height=600,
                            status=MediaStatus.ACTIVE,
                        ),
                        MediaAsset(
                            id=related_media_id,
                            owner_user_id=uuid4(),
                            cloudinary_public_id="private/owner/related-source",
                            cloudinary_version=1,
                            resource_type="image",
                            access_mode="authenticated",
                            original_filename="related.png",
                            mime_type="image/png",
                            bytes=512,
                            width=640,
                            height=480,
                            status=MediaStatus.ACTIVE,
                        ),
                    ]
                )
                session.add_all(
                    [
                        PublicWorkMedia(
                            public_work_id=public_id,
                            media_asset_id=media_id,
                            media_kind=PublicMediaKind.IMAGE,
                            sort_order=0,
                            alt_text="Public artwork",
                            derivative_status=DerivativeStatus.READY,
                            derivative_url=(
                                "https://res.cloudinary.com/demo/image/upload/"
                                "public/derivatives/safe.webp"
                            ),
                            derivative_public_id="public/derivatives/safe",
                            derivative_mime_type="image/webp",
                            derivative_width=1600,
                            derivative_height=900,
                        ),
                        PublicWorkMedia(
                            id=related_media_relation_id,
                            public_work_id=related_id,
                            media_asset_id=related_media_id,
                            media_kind=PublicMediaKind.IMAGE,
                            sort_order=0,
                            alt_text="Related artwork",
                            derivative_status=DerivativeStatus.READY,
                            derivative_url=(
                                "https://res.cloudinary.com/demo/image/upload/"
                                "public/derivatives/related.webp"
                            ),
                            derivative_public_id="public/derivatives/related",
                            derivative_mime_type="image/webp",
                            derivative_width=640,
                            derivative_height=480,
                        ),
                    ]
                )
                session.add(
                    PublicWorkSlugHistory(
                        public_work_id=public_id,
                        slug="old-public-work",
                    )
                )
            cache = MemoryCache()
            service = PublicWorkDetailService(session, cache=cache)
            public = await service.get(str(public_id))
            assert public is not None
            assert public.redirected is False
            assert public.slug == str(public_id)
            assert public.canonical_slug == str(public_id)
            assert public.certificate is None
            assert public.proof is None
            assert not hasattr(public, "owner_user_id")
            assert public.media[0].is_thumbnail is True
            assert tuple(item.slug for item in public.related_works) == (
                str(related_id),
            )
            assert public.related_works[0].thumbnail_url is not None
            assert public.related_works[0].thumbnail_url == (
                f"/api/v1/public/works/{related_id}/media/"
                f"{related_media_relation_id}?cover=true"
            )
            assert public.related_works[0].thumbnail_alt_text == "Related artwork"
            payload = PublicWorkDetailProjectionData.model_validate(
                public
            ).model_dump_json()
            assert "source-object-key" not in payload
            assert "public/derivatives/safe.webp" in payload
            assert await service.get(str(public_id)) == public
            assert len(cache.values) == 1

            unlisted = await service.get("unlisted-work")
            assert unlisted is not None
            assert unlisted.visibility is PublicWorkVisibility.UNLISTED
            assert await service.get("private-work") is None
            assert await service.get("suspended-work") is None
            assert await service.get("hidden-work") is None

            current_alias = await service.get("public-work")
            assert current_alias is not None
            assert current_alias.redirected is True
            assert current_alias.canonical_slug == str(public_id)

            old = await service.get("old-public-work")
            assert old is not None
            assert old.redirected is True
            assert old.canonical_slug == str(public_id)
            for status in (
                PublicationStatus.HIDDEN,
                PublicationStatus.SUSPENDED,
                PublicationStatus.ARCHIVED,
            ):
                async with session.begin():
                    restricted = await session.get(PublicWork, public_id)
                    assert restricted is not None
                    restricted.publication_status = status
                assert await service.get("old-public-work") is None
                assert await service.get(str(public_id)) is None
        await engine.dispose()

    asyncio.run(exercise())


@pytest.mark.parametrize("phase", ["warm", "get", "set"])
@pytest.mark.parametrize("related", [False, True], ids=["main", "related"])
@pytest.mark.parametrize("change", ["hide", "private", "unlisted"])
def test_detail_rechecks_publication_across_cache_io(
    phase: str, related: bool, change: str
) -> None:
    async def exercise() -> None:
        engine = create_async_engine("sqlite+aiosqlite://")
        factory = async_sessionmaker(engine, expire_on_commit=False)
        cache = MemoryCache()
        category = Category(id=uuid4(), code="ART", name="Art", slug="art")

        def published(title: str) -> PublicWork:
            return PublicWork(
                id=uuid4(),
                owner_user_id=uuid4(),
                dossier_id=uuid4(),
                slug=title.lower(),
                title=title,
                short_description="Example",
                category_id=category.id,
                published_at=NOW,
                publication_status=PublicationStatus.PUBLISHED,
                visibility=PublicWorkVisibility.PUBLIC,
            )

        main, sibling, control = (
            published(name) for name in ("Main", "Sibling", "Control")
        )

        async def change_visibility() -> None:
            async with factory.begin() as writer:
                row = await writer.get(PublicWork, sibling.id if related else main.id)
                assert row is not None
                if change == "hide":
                    row.publication_status = PublicationStatus.HIDDEN
                else:
                    row.visibility = (
                        PublicWorkVisibility.PRIVATE
                        if change == "private"
                        else PublicWorkVisibility.UNLISTED
                    )
                row.version += 1

        async def service() -> AsyncIterator[PublicWorkDetailService]:
            async with factory() as session:
                yield PublicWorkDetailService(session, cache=cache)

        app = create_application()
        app.dependency_overrides[enforce_public_rate_limit] = lambda: None
        app.dependency_overrides[get_public_work_detail_service] = service
        path = f"/api/v1/public/works/{main.id}"
        try:
            async with engine.begin() as connection:
                await connection.run_sync(Base.metadata.create_all)
            async with factory.begin() as session:
                session.add_all([category, main, sibling, control])

            async with httpx.AsyncClient(
                transport=httpx.ASGITransport(app=app), base_url="http://test"
            ) as client:
                if phase != "set":
                    warm = await client.get(path)
                    assert warm.status_code == 200
                    assert "Sibling" in warm.text and "Control" in warm.text
                    assert len(cache.values) == 1
                if phase == "warm":
                    await change_visibility()
                    response = await client.get(path)
                else:
                    operation = cache.get if phase == "get" else cache.set

                    async def commit_during_io(*args: str) -> str | None:
                        await change_visibility()
                        return await operation(*args)

                    with patch.object(cache, phase, side_effect=commit_during_io) as io:
                        response = await client.get(path)
                        io.assert_awaited_once()

                for result in (response, await client.get(path)):
                    if not related and change != "unlisted":
                        assert result.status_code == 404
                        assert "Main" not in result.text
                        continue
                    assert result.status_code == 200
                    assert result.json()["data"]["title"] == "Main"
                    assert "Control" in result.text
                    if related:
                        assert "Sibling" not in result.text
                        assert "X-Robots-Tag" not in result.headers
                    else:
                        assert result.headers["X-Robots-Tag"] == "noindex, nofollow"
        finally:
            app.dependency_overrides.clear()
            await engine.dispose()

    asyncio.run(exercise())
