import asyncio
from collections.abc import AsyncIterator
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import cast
from unittest.mock import AsyncMock, patch
from uuid import UUID, uuid4

import httpx
import pytest
from fastapi.testclient import TestClient
from redis.asyncio import Redis
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.db.base import Base
from app.main import create_application
from app.modules.blockchain.models import Certificate, CertificateStatus
from app.modules.dossiers.models import Category
from app.modules.public.catalog_cache import RedisPublicCatalogCache
from app.modules.public.catalog_query_service import (
    PublicCatalogQueryService,
    PublicWorkSort,
)
from app.modules.public.dependencies import enforce_public_rate_limit
from app.modules.public.models import (
    DerivativeStatus,
    PublicationStatus,
    PublicMediaKind,
    PublicTag,
    PublicWork,
    PublicWorkMedia,
    PublicWorkTag,
    PublicWorkVisibility,
)
from app.modules.public.publication_dependencies import get_public_catalog_query_service
from app.tests.test_public_catalog_cache import FakeRedis


def test_public_work_sort_is_validated_before_catalog_lookup() -> None:
    app = create_application()
    app.dependency_overrides[enforce_public_rate_limit] = lambda: None
    service = AsyncMock(spec=PublicCatalogQueryService)
    service.list_works.return_value = ([], 0)
    app.dependency_overrides[get_public_catalog_query_service] = lambda: service
    try:
        with TestClient(app) as client:
            url = "/api/v1/public/works"
            response = client.get(url, params={"sort": "unsupported"})
            assert response.status_code == 422
            service.list_works.assert_not_called()

            for sort in PublicWorkSort:
                response = client.get(url, params={"sort": sort.value})
                assert response.status_code == 200
                assert service.list_works.await_args.kwargs["sort"] is sort
    finally:
        app.dependency_overrides.clear()


class MemoryCache:
    def __init__(self) -> None:
        self.values: dict[str, str] = {}
        self.get_count = 0

    async def get(self, key: str) -> str | None:
        self.get_count += 1
        return self.values.get(key)

    async def set(self, key: str, value: str) -> None:
        self.values[key] = value


NOW = datetime(2026, 7, 31, 8, tzinfo=UTC)


@pytest.mark.parametrize("change_type", ["hide", "private"])
@pytest.mark.parametrize(
    "delayed_write",
    [None, "?category=art&pageSize=12", "/featured?limit=3"],
    ids=["timeout-after-commit", "list-write", "featured-write"],
)
def test_public_lists_recheck_visibility_across_cache_io(
    tmp_path: Path, change_type: str, delayed_write: str | None
) -> None:
    async def exercise() -> None:
        database = (tmp_path / "catalog-hide.sqlite3").as_posix()
        engine = create_async_engine(f"sqlite+aiosqlite:///{database}")
        factory = async_sessionmaker(engine, expire_on_commit=False)
        redis = FakeRedis()

        async def service() -> AsyncIterator[PublicCatalogQueryService]:
            async with factory() as session:
                yield PublicCatalogQueryService(
                    session,
                    cache=RedisPublicCatalogCache(cast(Redis, redis), ttl_seconds=60),
                    clock=lambda: NOW,
                )

        app = create_application()
        app.dependency_overrides[enforce_public_rate_limit] = lambda: None
        app.dependency_overrides[get_public_catalog_query_service] = service
        try:
            async with engine.begin() as connection:
                await connection.run_sync(Base.metadata.create_all)
            category = Category(id=uuid4(), code="ART", name="Art", slug="art")

            def published(title: str) -> PublicWork:
                return PublicWork(
                    id=uuid4(),
                    dossier_id=uuid4(),
                    owner_user_id=uuid4(),
                    slug=title.lower(),
                    title=title,
                    category_id=category.id,
                    short_description="Test",
                    publication_status=PublicationStatus.PUBLISHED,
                    visibility=PublicWorkVisibility.PUBLIC,
                    published_at=NOW - timedelta(days=1),
                    featured_at=NOW,
                )

            work = published("Sample")
            async with factory.begin() as session:
                session.add_all([category, work, published("Control")])

            async with httpx.AsyncClient(
                transport=httpx.ASGITransport(app=app), base_url="http://test"
            ) as client:

                async def revoke() -> None:
                    async with factory.begin() as writer:
                        stored = await writer.get(PublicWork, work.id)
                        assert stored is not None
                        if change_type == "hide":
                            stored.publication_status = PublicationStatus.HIDDEN
                        else:
                            stored.visibility = PublicWorkVisibility.PRIVATE

                async def check(expected: list[str], suffix: str) -> None:
                    response = await client.get("/api/v1/public/works" + suffix)
                    assert response.status_code == 200
                    body = response.json()
                    assert sorted(item["title"] for item in body["data"]) == expected
                    if suffix.startswith("?"):
                        assert body["meta"]["total"] == len(expected)

                if delayed_write is not None:
                    # Commit in a second session after SQL has returned the cards
                    # but before the cache write completes. No timing assumptions.
                    store = RedisPublicCatalogCache.set

                    async def during_write(
                        cache: RedisPublicCatalogCache, key: str, value: str
                    ) -> None:
                        assert "Sample" in value
                        await revoke()
                        await store(cache, key, value)

                    with patch.object(RedisPublicCatalogCache, "set", during_write):
                        await check(["Control"], delayed_write)
                    await check(["Control"], delayed_write)
                    return

                async def check_both(expected: list[str]) -> None:
                    for suffix in ("?category=art&pageSize=12", "/featured?limit=3"):
                        await check(expected, suffix)

                await check_both(["Control", "Sample"])
                warm = dict(redis.values)
                assert len(warm) == 2
                await revoke()

                # The invalidation event has not arrived. Recovery must recheck
                # both warm entries against the committed publication state.
                with patch.object(redis, "get", side_effect=TimeoutError) as read:
                    await check_both(["Control"])
                    read.assert_awaited()
                assert redis.values == warm
                await check_both(["Control"])
                assert redis.values.keys() == warm.keys()
                for value in redis.values.values():
                    assert b"Control" in value and b"Sample" not in value
        finally:
            app.dependency_overrides.clear()
            await engine.dispose()

    asyncio.run(exercise())


def test_catalog_page_boundaries_break_ties_by_descending_id(tmp_path: Path) -> None:
    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'ties.sqlite3').as_posix()}"
        )
        factory = async_sessionmaker(engine, expire_on_commit=False)
        category = Category(id=uuid4(), code="ART", name="Art", slug="art")
        ids = [UUID(int=i) for i in (3, 1, 5, 2, 4)]
        try:
            async with engine.begin() as connection:
                await connection.run_sync(Base.metadata.create_all)
            async with factory.begin() as session:
                session.add(category)
                for work_id in ids:
                    session.add(
                        PublicWork(
                            id=work_id,
                            dossier_id=uuid4(),
                            owner_user_id=uuid4(),
                            slug=f"work-{work_id.int}",
                            title="Art",
                            category_id=category.id,
                            short_description="Test",
                            publication_status=PublicationStatus.PUBLISHED,
                            visibility=PublicWorkVisibility.PUBLIC,
                            published_at=NOW - timedelta(days=1),
                            featured_at=NOW,
                        )
                    )
            expected = sorted(ids, reverse=True)
            async with factory() as session:
                service = PublicCatalogQueryService(session, clock=lambda: NOW)
                for sort in PublicWorkSort:
                    for page in range(1, 5):
                        rows, total = await service.list_works(
                            query=None,
                            category_slug="art",
                            tag_slug=None,
                            organization_id=None,
                            published_from=None,
                            published_to=None,
                            sort=sort,
                            page=page,
                            page_size=2,
                        )
                        assert total == len(ids)
                        start = 2 * (page - 1)
                        assert [row.id for row in rows] == expected[start : start + 2]
        finally:
            await engine.dispose()

    asyncio.run(exercise())


def test_listing_filters_and_never_leaks_non_public_works(tmp_path: Path) -> None:
    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'listing.sqlite3').as_posix()}"
        )
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        category = Category(id=uuid4(), code="ART", name="Art", slug="art")
        inactive_category = Category(
            id=uuid4(), code="HIDDEN", name="Hidden", slug="hidden", is_active=False
        )
        tag = PublicTag(id=uuid4(), name="Modern", slug="modern")
        organization_id = uuid4()
        thumbnail_media_id = uuid4()
        thumbnail_relation_id = uuid4()
        visible = PublicWork(
            id=uuid4(),
            dossier_id=uuid4(),
            owner_user_id=uuid4(),
            organization_id=organization_id,
            slug="visible-work",
            title="Visible 100% work",
            short_description="Safe public description",
            author_display_name="Approved artist",
            category_id=category.id,
            publication_status=PublicationStatus.PUBLISHED,
            visibility=PublicWorkVisibility.PUBLIC,
            published_at=NOW,
            featured_at=NOW - timedelta(days=1),
            featured_until=NOW + timedelta(days=1),
            view_count=10,
            thumbnail_media_id=thumbnail_media_id,
        )
        revoked_certificate = Certificate(
            id=uuid4(),
            certificate_number=f"CNS-2026-{uuid4().hex[:12].upper()}",
            dossier_id=uuid4(),
            current_version_no=1,
            status=CertificateStatus.REVOKED,
            issued_at=NOW,
            public_token_hash="ab" * 32,
            qr_payload="https://cns.example/verify/revoked-token",
        )
        revoked_work = PublicWork(
            dossier_id=revoked_certificate.dossier_id,
            owner_user_id=uuid4(),
            certificate_id=revoked_certificate.id,
            slug="revoked-work",
            title="Revoked work",
            short_description="Must remain verifiable but undiscoverable",
            category_id=category.id,
            publication_status=PublicationStatus.PUBLISHED,
            visibility=PublicWorkVisibility.PUBLIC,
            published_at=NOW,
        )
        excluded = [
            PublicWork(
                dossier_id=uuid4(),
                owner_user_id=uuid4(),
                slug=f"excluded-{index}",
                title="Secret work",
                short_description="Must not leak",
                category_id=(inactive_category.id if index == 2 else category.id),
                publication_status=(
                    PublicationStatus.HIDDEN
                    if index == 0
                    else PublicationStatus.PUBLISHED
                ),
                visibility=(
                    PublicWorkVisibility.PUBLIC
                    if index != 1
                    else PublicWorkVisibility.UNLISTED
                ),
                published_at=NOW,
            )
            for index in range(3)
        ]
        async with factory() as session:
            async with session.begin():
                session.add_all(
                    [
                        category,
                        inactive_category,
                        tag,
                        visible,
                        revoked_certificate,
                        revoked_work,
                        *excluded,
                    ]
                )
                session.add(PublicWorkTag(public_work_id=visible.id, tag_id=tag.id))
                session.add(
                    PublicWorkMedia(
                        id=thumbnail_relation_id,
                        public_work_id=visible.id,
                        media_asset_id=thumbnail_media_id,
                        media_kind=PublicMediaKind.IMAGE,
                        sort_order=0,
                        alt_text="Approved artwork preview",
                        derivative_status=DerivativeStatus.READY,
                        derivative_url="https://cdn.example.test/public/work.webp",
                        derivative_mime_type="image/webp",
                    )
                )
            cache = MemoryCache()
            service = PublicCatalogQueryService(
                session,
                cache=cache,
                clock=lambda: NOW,
            )
            rows, total = await service.list_works(
                query=None,
                category_slug="art",
                tag_slug="modern",
                organization_id=organization_id,
                published_from=NOW - timedelta(days=1),
                published_to=NOW + timedelta(days=1),
                sort=PublicWorkSort.NEWEST,
                page=1,
                page_size=20,
            )
            assert total == 1
            assert len(rows) == 1
            assert rows[0].slug == str(visible.id)
            assert rows[0].is_featured is True
            assert rows[0].thumbnail_url == (
                f"/api/v1/public/works/{visible.id}/media/"
                f"{thumbnail_relation_id}?cover=true"
            )
            assert rows[0].thumbnail_alt_text == "Approved artwork preview"
            assert tuple(item.slug for item in rows[0].tags) == ("modern",)
            assert not hasattr(rows[0], "owner_user_id")
            discovery_rows, discovery_total = await service.list_works(
                query=None,
                category_slug=None,
                tag_slug=None,
                organization_id=None,
                published_from=None,
                published_to=None,
                sort=PublicWorkSort.NEWEST,
                page=1,
                page_size=20,
            )
            assert discovery_total == 1
            assert tuple(item.slug for item in discovery_rows) == (str(visible.id),)

            async with session.begin():
                category.slug = None
            missing_slug_rows, missing_slug_total = await PublicCatalogQueryService(
                session,
                clock=lambda: NOW,
            ).list_works(
                query=None,
                category_slug=None,
                tag_slug=None,
                organization_id=None,
                published_from=None,
                published_to=None,
                sort=PublicWorkSort.NEWEST,
                page=1,
                page_size=20,
            )
            assert missing_slug_rows == ()
            assert missing_slug_total == 0

            async with session.begin():
                category.slug = "art"
            cached_rows, cached_total = await service.list_works(
                query=None,
                category_slug="art",
                tag_slug="modern",
                organization_id=organization_id,
                published_from=NOW - timedelta(days=1),
                published_to=NOW + timedelta(days=1),
                sort=PublicWorkSort.NEWEST,
                page=1,
                page_size=20,
            )
            assert cached_rows == rows
            assert cached_total == total
            assert len(cache.values) == 2

            async with session.begin():
                visible.publication_status = PublicationStatus.HIDDEN
                visible.visibility = PublicWorkVisibility.PRIVATE
            after_hide, after_hide_total = await service.list_works(
                query=None,
                category_slug="art",
                tag_slug="modern",
                organization_id=organization_id,
                published_from=NOW - timedelta(days=1),
                published_to=NOW + timedelta(days=1),
                sort=PublicWorkSort.NEWEST,
                page=1,
                page_size=20,
            )
            assert after_hide == ()
            assert after_hide_total == 0

            fuzzed, fuzzed_total = await service.list_works(
                query="%' OR 1=1 --_",
                category_slug=None,
                tag_slug=None,
                organization_id=None,
                published_from=None,
                published_to=None,
                sort=PublicWorkSort.NEWEST,
                page=1,
                page_size=1,
            )
            assert fuzzed == ()
            assert fuzzed_total == 0
            assert len(cache.values) == 3
        await engine.dispose()

    asyncio.run(exercise())


def test_featured_query_enforces_window_and_public_state(tmp_path: Path) -> None:
    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'featured-list.sqlite3').as_posix()}"
        )
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        category = Category(
            id=uuid4(), code="FEATURED", name="Featured", slug="featured"
        )

        def work(
            slug: str,
            *,
            featured_at: datetime,
            featured_until: datetime | None,
            status: PublicationStatus = PublicationStatus.PUBLISHED,
        ) -> PublicWork:
            return PublicWork(
                dossier_id=uuid4(),
                owner_user_id=uuid4(),
                slug=slug,
                title=slug,
                short_description="Safe public description",
                category_id=category.id,
                publication_status=status,
                visibility=PublicWorkVisibility.PUBLIC,
                published_at=NOW - timedelta(days=1),
                featured_at=featured_at,
                featured_until=featured_until,
            )

        async with factory() as session:
            async with session.begin():
                session.add(category)
                active_featured = work(
                    "active-featured",
                    featured_at=NOW,
                    featured_until=NOW + timedelta(seconds=1),
                )
                session.add_all(
                    [
                        active_featured,
                        work(
                            "expired-featured",
                            featured_at=NOW - timedelta(days=1),
                            featured_until=NOW,
                        ),
                        work(
                            "future-featured",
                            featured_at=NOW + timedelta(seconds=1),
                            featured_until=None,
                        ),
                        work(
                            "suspended-featured",
                            featured_at=NOW - timedelta(days=1),
                            featured_until=None,
                            status=PublicationStatus.SUSPENDED,
                        ),
                    ]
                )
            service = PublicCatalogQueryService(session, clock=lambda: NOW)
            rows = await service.list_featured(limit=12)
            assert tuple(row.slug for row in rows) == (str(active_featured.id),)
            assert rows[0].is_featured is True
            assert not hasattr(rows[0], "owner_user_id")
        await engine.dispose()

    asyncio.run(exercise())
