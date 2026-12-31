import asyncio
from datetime import UTC, datetime, timedelta
from pathlib import Path
from uuid import uuid4

import pytest
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

import app.main  # noqa: F401 - register all tables referenced by public works
from app.db.base import Base
from app.modules.blockchain.models import Certificate
from app.modules.dossiers.models import Category, Dossier
from app.modules.public.models import (
    PublicationStatus,
    PublicTag,
    PublicWork,
    PublicWorkTag,
    PublicWorkVisibility,
)
from app.modules.search.autocomplete_cache import RedisAutocompleteCache
from app.modules.search.discovery_repository import SearchDiscoveryRepository
from app.modules.search.discovery_service import SearchDiscoveryService
from app.modules.search.repository import SearchRepository
from app.modules.search.service import PublicSearchService
from app.modules.search.types import AutocompleteSuggestion
from app.tests.test_search_autocomplete import MemoryRedis
from app.tests.test_search_discovery import MemoryCache


@pytest.mark.parametrize("surface", ["search", "autocomplete", "related", "source"])
@pytest.mark.parametrize("state", ["private", "unlisted", "hidden"])
@pytest.mark.parametrize("phase", ["warm", "write"])
def test_cached_search_requires_current_visibility(
    tmp_path: Path, surface: str, state: str, phase: str
) -> None:
    async def exercise() -> None:
        engine = create_async_engine(
            f"sqlite+aiosqlite:///{(tmp_path / 'visibility.db').as_posix()}"
        )
        async with engine.begin() as connection:
            await connection.run_sync(
                Base.metadata.create_all,
                tables=[
                    model.__table__
                    for model in (
                        Category,
                        Dossier,
                        Certificate,
                        PublicWork,
                        PublicTag,
                        PublicWorkTag,
                    )
                ],
            )
        factory = async_sessionmaker(engine, expire_on_commit=False)
        category = Category(id=uuid4(), code="ART", name="Art", slug="art")
        now = datetime.now(UTC)

        def work(name: str, age: int) -> PublicWork:
            return PublicWork(
                id=uuid4(),
                owner_user_id=uuid4(),
                dossier_id=uuid4(),
                slug=name,
                title=name,
                short_description="Demo",
                category_id=category.id,
                published_at=now - timedelta(days=age),
                publication_status=PublicationStatus.PUBLISHED,
                visibility=PublicWorkVisibility.PUBLIC,
            )

        source, target, control = (
            work("source", 2),
            work("item-target", 0),
            work("item-control", 1),
        )
        tag = PublicTag(id=uuid4(), name="item-tag", slug="item-tag")
        async with factory.begin() as session:
            session.add_all([category, source, target, control, tag])
            await session.flush()
            session.add(PublicWorkTag(public_work_id=target.id, tag_id=tag.id))

        changed = False

        async def withdraw() -> None:
            nonlocal changed
            async with factory.begin() as writer:
                row = await writer.get(
                    PublicWork, source.id if surface == "source" else target.id
                )
                assert row is not None
                if state == "hidden":
                    row.publication_status = PublicationStatus.HIDDEN
                else:
                    row.visibility = PublicWorkVisibility[state.upper()]
                row.version += 1
            changed = True

        class Cache(MemoryCache):
            async def set(self, key: str, value: str) -> None:
                await super().set(key, value)
                if phase == "write" and not changed:
                    await withdraw()

        class Suggestions(RedisAutocompleteCache):
            async def set(
                self,
                normalized_query: str,
                suggestions: tuple[AutocompleteSuggestion, ...],
            ) -> None:
                await super().set(normalized_query, suggestions)
                if phase == "write" and not changed:
                    await withdraw()

        cache = Cache()
        suggestions = Suggestions(MemoryRedis(), ttl_seconds=60)  # type: ignore[arg-type]

        async def read() -> list[str]:
            async with factory() as session:
                service = PublicSearchService(
                    SearchRepository(session),
                    result_cache=cache,
                    autocomplete_cache=suggestions,
                )
                if surface == "search":
                    page = (
                        await service.search(query=None, sort="newest", page_size=1)
                    ).page
                    assert page.next_cursor
                    return [item.slug for item in page.items]
                if surface == "autocomplete":
                    return [
                        item.slug for item in await service.autocomplete(query="item")
                    ]
                discovery = SearchDiscoveryService(
                    SearchDiscoveryRepository(session), cache=cache
                )
                return [item.slug for item in await discovery.related(slug=source.slug)]

        try:
            if phase == "warm":
                initial = await read()
                assert target.slug in initial
                if surface == "autocomplete":
                    assert tag.slug in initial
                await withdraw()
            expected = [] if surface == "source" else [control.slug]
            assert await read() == expected
            assert changed
            assert await read() == expected
        finally:
            await engine.dispose()

    asyncio.run(exercise())
