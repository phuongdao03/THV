import asyncio
from datetime import UTC, datetime
from pathlib import Path
from uuid import uuid4

import pytest
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.core.errors import DomainError
from app.db.base import Base
from app.modules.auth.account_setup import (
    AccountSetupService,
    get_account_setup_status,
)
from app.modules.auth.dependencies import (
    get_current_principal,
    get_employee_profile_link_status,
)
from app.modules.auth.errors import AccountSetupRequiredError
from app.modules.auth.models import (
    AccountType,
    Role,
    User,
    UserRole,
    UserStatus,
)
from app.modules.auth.security import Argon2PasswordHasher
from app.modules.auth.session_service import AuthPrincipal
from app.modules.community.dependencies import CommunityEngagementService
from app.modules.community.models import CommunityProfile, CommunityUsername
from app.modules.wallet import models as wallet_models  # noqa: F401


class AllowSetupAttempts:
    async def check(self, *, email: str, client_ip: str) -> None:
        assert email.endswith("@gmail.com")
        assert client_ip == "127.0.0.1"


async def _create_public_account(
    session,
    *,
    role_code: str | None = "VIEWER",
) -> tuple[User, AuthPrincipal]:
    user = User(
        email="new.member@gmail.com",
        password_hash=None,
        status=UserStatus.ACTIVE,
        email_verified_at=datetime.now(UTC),
        account_type=AccountType.PUBLIC_USER,
    )
    session.add(user)
    await session.flush()
    if role_code is not None:
        role = Role(code=role_code)
        session.add(role)
        await session.flush()
        session.add(UserRole(user_id=user.id, role_id=role.id))
        await session.flush()
    return user, AuthPrincipal(
        user_id=user.id,
        session_id=uuid4(),
        email=user.email,
        roles=(role_code,) if role_code is not None else (),
        account_type=AccountType.PUBLIC_USER,
    )


def test_google_account_requires_username_and_local_password(tmp_path: Path) -> None:
    async def scenario() -> None:
        database_path = tmp_path / "account-setup-status.sqlite3"
        engine = create_async_engine(f"sqlite+aiosqlite:///{database_path.as_posix()}")
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        async with factory() as session:
            async with session.begin():
                _, principal = await _create_public_account(session)

            status = await get_account_setup_status(session, principal)
            assert not session.in_transaction()

            # /auth/me looks up the employee link on this same session first.
            assert not await get_employee_profile_link_status(session, principal)
            transaction = session.get_transaction()
            assert transaction is not None
            assert await get_account_setup_status(session, principal) == status
            assert session.get_transaction() is transaction
            with pytest.raises(AccountSetupRequiredError):
                await get_current_principal(principal, session)

        assert status.required is True
        assert status.username_required is True
        assert status.password_required is True
        await engine.dispose()

    asyncio.run(scenario())


def test_public_account_without_role_still_requires_setup(tmp_path: Path) -> None:
    async def scenario() -> None:
        database_path = tmp_path / "account-setup-roleless.sqlite3"
        engine = create_async_engine(f"sqlite+aiosqlite:///{database_path.as_posix()}")
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        async with factory() as session:
            async with session.begin():
                _, principal = await _create_public_account(session, role_code=None)

            status = await get_account_setup_status(session, principal)
            with pytest.raises(AccountSetupRequiredError):
                await get_current_principal(principal, session)

        assert status.required is True
        assert status.username_required is True
        assert status.password_required is True
        await engine.dispose()

    asyncio.run(scenario())


def test_completion_claims_username_and_hashes_password_atomically(
    tmp_path: Path,
) -> None:
    async def scenario() -> None:
        database_path = tmp_path / "account-setup-complete.sqlite3"
        engine = create_async_engine(f"sqlite+aiosqlite:///{database_path.as_posix()}")
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        hasher = Argon2PasswordHasher()
        async with factory() as session:
            async with session.begin():
                user, principal = await _create_public_account(session)

            community = CommunityEngagementService(
                session,
                avatar_max_bytes=5 * 1024 * 1024,
                username_cooldown_days=30,
            )
            service = AccountSetupService(
                session=session,
                password_hasher=hasher,
                rate_limiter=AllowSetupAttempts(),
            )
            status = await service.complete(
                principal=principal,
                username="lan_anh",
                password="A strong app password 2026",
                client_ip="127.0.0.1",
                community=community,
            )

            saved_user = await session.get(User, user.id)
            profile = await session.get(CommunityProfile, user.id)
            claimed = await session.get(CommunityUsername, "lan_anh")

        assert status.required is False
        assert status.username_required is False
        assert status.password_required is False
        assert profile is not None and profile.username == "lan_anh"
        assert claimed is not None and claimed.user_id == user.id
        assert saved_user is not None
        assert saved_user.password_hash != "A strong app password 2026"
        assert await hasher.verify(
            saved_user.password_hash or "",
            "A strong app password 2026",
        )
        await engine.dispose()

    asyncio.run(scenario())


def test_taken_username_does_not_leave_a_password_set(tmp_path: Path) -> None:
    async def scenario() -> None:
        database_path = tmp_path / "account-setup-conflict.sqlite3"
        engine = create_async_engine(f"sqlite+aiosqlite:///{database_path.as_posix()}")
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        async with factory() as session:
            async with session.begin():
                user, principal = await _create_public_account(session)
                user_id = user.id
                other = User(
                    email="existing.member@gmail.com",
                    password_hash="existing-hash",
                    status=UserStatus.ACTIVE,
                    email_verified_at=datetime.now(UTC),
                    account_type=AccountType.PUBLIC_USER,
                )
                session.add(other)
                await session.flush()
                session.add(CommunityProfile(user_id=other.id, username="lan_anh"))

            service = AccountSetupService(
                session=session,
                password_hasher=Argon2PasswordHasher(),
                rate_limiter=AllowSetupAttempts(),
            )
            community = CommunityEngagementService(
                session,
                avatar_max_bytes=5 * 1024 * 1024,
                username_cooldown_days=30,
            )
            with pytest.raises(DomainError):
                await service.complete(
                    principal=principal,
                    username="lan_anh",
                    password="A strong app password 2026",
                    client_ip="127.0.0.1",
                    community=community,
                )

            saved_user = await session.get(User, user_id)
            profile = await session.get(CommunityProfile, user_id)

        assert saved_user is not None and saved_user.password_hash is None
        assert profile is None
        await engine.dispose()

    asyncio.run(scenario())


def test_internal_roles_do_not_require_public_account_setup(tmp_path: Path) -> None:
    async def scenario() -> None:
        database_path = tmp_path / "account-setup-internal.sqlite3"
        engine = create_async_engine(f"sqlite+aiosqlite:///{database_path.as_posix()}")
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)
        factory = async_sessionmaker(engine, expire_on_commit=False)
        async with factory() as session:
            principal = AuthPrincipal(
                user_id=uuid4(),
                session_id=uuid4(),
                email="moderator@gmail.com",
                roles=("MODERATOR",),
                account_type=AccountType.PUBLIC_USER,
            )
            status = await get_account_setup_status(session, principal)

        assert status.required is False
        assert status.username_required is False
        assert status.password_required is False
        await engine.dispose()

    asyncio.run(scenario())
