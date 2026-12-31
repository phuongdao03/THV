import asyncio
import os
from uuid import UUID, uuid4

import pytest
from sqlalchemy import select, text
from sqlalchemy.engine import make_url
from sqlalchemy.ext.asyncio import (
    AsyncConnection,
    AsyncEngine,
    AsyncSession,
    create_async_engine,
)
from sqlalchemy.schema import CreateSchema, DropSchema

from app import main as _main  # noqa: F401  Register related models.
from app.db.base import Base
from app.modules.auth.models import User, UserStatus
from app.modules.auth.session_service import AuthPrincipal
from app.modules.community.errors import CommunityConflictError
from app.modules.community.models import (
    CommunityCategory,
    CommunityModerationAction,
    CommunityModerationEvent,
    CommunityModerationLog,
    CommunityPost,
    CommunityPostStatus,
)
from app.modules.community.schemas import CommunityPostRequest
from app.modules.community.service import CommunityService


async def _connection_ids(a: AsyncConnection, b: AsyncConnection) -> list[int]:
    pids = []
    for connection in (a, b):
        pids.append(
            int(
                (await connection.execute(text("SELECT pg_backend_pid()"))).scalar_one()
            )
        )
        await connection.rollback()
    assert pids[0] != pids[1]
    return pids


async def _wait_for_locks(pids: list[int], blocker: AsyncConnection) -> None:
    waiting = text(
        "SELECT cardinality(pg_blocking_pids(:a)) > 0 "
        "AND cardinality(pg_blocking_pids(:b)) > 0"
    )
    while not await blocker.scalar(waiting, {"a": pids[0], "b": pids[1]}):
        await asyncio.sleep(0.02)


async def _create_draft(
    engine: AsyncEngine, owner: AuthPrincipal, *, concurrent: bool
) -> UUID:
    category_id = uuid4()
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)
    async with AsyncSession(engine, expire_on_commit=False) as session:
        async with session.begin():
            session.add(
                User(id=owner.user_id, email=owner.email, status=UserStatus.ACTIVE)
            )
            session.add(
                CommunityCategory(
                    id=category_id,
                    name="Test",
                    slug="test",
                    description="Test category",
                )
            )
    key = uuid4()
    payload = CommunityPostRequest(
        title="Shared draft", content="One publication", category_id=category_id
    )

    async def create(connection: AsyncConnection) -> UUID:
        async with AsyncSession(connection, expire_on_commit=False) as session:
            row = await CommunityService(session).create_draft(
                owner, payload, creation_key=key
            )
            return row.post.id

    if concurrent:
        async with engine.connect() as a, engine.connect() as b:
            async with asyncio.timeout(20), asyncio.TaskGroup() as tasks:
                async with engine.begin() as blocker:
                    await blocker.scalar(
                        select(User.id)
                        .where(User.id == owner.user_id)
                        .with_for_update()
                    )
                    pids = await _connection_ids(a, b)
                    first = tasks.create_task(create(a))
                    second = tasks.create_task(create(b))
                    await _wait_for_locks(pids, blocker)
            ids = [first.result(), second.result()]
    else:
        async with engine.connect() as connection:
            ids = [await create(connection), await create(connection)]
    assert ids[0] == ids[1]
    async with engine.connect() as connection:
        assert list(await connection.scalars(select(CommunityPost.id))) == [ids[0]]
    return ids[0]


async def _check_publication(engine: AsyncEngine, *, concurrent: bool) -> None:
    owner = AuthPrincipal(
        user_id=uuid4(),
        session_id=uuid4(),
        email="editor@example.test",
        roles=("USER",),
    )
    post_id = await _create_draft(engine, owner, concurrent=concurrent)

    async def submit(connection: AsyncConnection) -> str:
        async with AsyncSession(connection, expire_on_commit=False) as session:
            try:
                row = await CommunityService(session).submit(
                    owner, post_id, request_id=str(uuid4())
                )
            except CommunityConflictError:
                return "conflict"
            assert row.post.id == post_id
            assert row.post.status == CommunityPostStatus.PUBLISHED
            return "published"

    if concurrent:
        async with engine.connect() as a, engine.connect() as b:
            pids = await _connection_ids(a, b)
            async with asyncio.timeout(20), asyncio.TaskGroup() as tasks:
                # Hold the row until both submissions actually wait on a database lock.
                async with engine.begin() as blocker:
                    assert (
                        await blocker.scalar(
                            select(CommunityPost.id)
                            .where(CommunityPost.id == post_id)
                            .with_for_update()
                        )
                        == post_id
                    )
                    first = tasks.create_task(submit(a))
                    second = tasks.create_task(submit(b))
                    await _wait_for_locks(pids, blocker)
            results = [first.result(), second.result()]
    else:
        async with engine.connect() as connection:
            results = [await submit(connection), await submit(connection)]

    assert sorted(results) == ["conflict", "published"]
    async with AsyncSession(engine) as session:
        actions = await session.scalars(
            select(CommunityModerationLog.action).where(
                CommunityModerationLog.post_id == post_id
            )
        )
        assert actions.all() == [CommunityModerationAction.PUBLISHED]
        events = await session.scalars(
            select(CommunityModerationEvent.action).where(
                CommunityModerationEvent.target_type == "POST",
                CommunityModerationEvent.target_id == str(post_id),
            )
        )
        assert events.all() == [CommunityModerationAction.PUBLISHED.value]
        assert (
            await session.scalar(
                select(CommunityPost.status).where(CommunityPost.id == post_id)
            )
            == CommunityPostStatus.PUBLISHED
        )


def test_publication_fixture_sequential_control() -> None:
    async def exercise() -> None:
        engine = create_async_engine("sqlite+aiosqlite://")
        try:
            await _check_publication(engine, concurrent=False)
        finally:
            await engine.dispose()

    asyncio.run(exercise())


def test_postgres_serializes_two_submissions_of_one_draft() -> None:
    url = os.getenv("COMMUNITY_TEST_DATABASE_URL")
    if not url:
        pytest.skip("Requires a disposable PostgreSQL test database")
    target = make_url(url)
    if target.drivername != "postgresql+asyncpg" or target.host not in {
        "127.0.0.1",
        "localhost",
        "::1",
    }:
        pytest.fail("Expected a disposable local PostgreSQL database with asyncpg")

    async def exercise(database_url: str) -> None:
        schema = f"community_test_{uuid4().hex}"
        engine = create_async_engine(
            database_url,
            # Migration 0002 installs citext in public. Qualify ORM tables so
            # create_all cannot reuse same-named tables from that schema.
            connect_args={"server_settings": {"search_path": f"{schema},public"}},
            execution_options={"schema_translate_map": {None: schema}},
        )
        try:
            async with engine.begin() as connection:
                await connection.execute(CreateSchema(schema))
                # On a fresh disposable database the extension belongs to the
                # temporary schema and is removed with it.
                await connection.execute(text("CREATE EXTENSION IF NOT EXISTS citext"))
            try:
                await _check_publication(engine, concurrent=True)
            finally:
                async with engine.begin() as connection:
                    await connection.execute(DropSchema(schema, cascade=True))
        finally:
            await engine.dispose()

    asyncio.run(exercise(url))
