from dataclasses import dataclass

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import DomainError
from app.modules.audit.service import AuditService
from app.modules.auth.models import AccountType, User, UserStatus
from app.modules.auth.rate_limit import RegistrationRateLimiter
from app.modules.auth.repositories import AuthRepository
from app.modules.auth.security import Argon2PasswordHasher
from app.modules.auth.session_service import AuthPrincipal
from app.modules.community.engagement_service import CommunityEngagementService
from app.modules.community.errors import CommunityConflictError
from app.modules.community.models import CommunityProfile
from app.modules.community.usernames import GENERATED_USERNAME
from app.modules.hr.models import Employee

PUBLIC_ACCOUNT_ROLES = frozenset({"VIEWER", "USER"})


@dataclass(frozen=True, slots=True)
class AccountSetupStatus:
    required: bool
    username_required: bool
    password_required: bool


NO_ACCOUNT_SETUP = AccountSetupStatus(
    required=False,
    username_required=False,
    password_required=False,
)


async def _status_in_transaction(
    session: AsyncSession,
    principal: AuthPrincipal,
    user: User | None = None,
) -> AccountSetupStatus:
    if principal.account_type is not AccountType.PUBLIC_USER:
        return NO_ACCOUNT_SETUP

    user = user or await session.get(User, principal.user_id)
    if (
        user is None
        or user.status is not UserStatus.ACTIVE
        or user.email_verified_at is None
        or user.account_type is not AccountType.PUBLIC_USER
    ):
        return NO_ACCOUNT_SETUP

    role_codes = frozenset(await AuthRepository(session).get_role_codes(user.id))
    if role_codes and not role_codes.issubset(PUBLIC_ACCOUNT_ROLES):
        return NO_ACCOUNT_SETUP

    employee_id = await session.scalar(
        select(Employee.id).where(Employee.user_id == user.id).limit(1)
    )
    if employee_id is not None:
        return NO_ACCOUNT_SETUP

    profile = await session.get(CommunityProfile, user.id)
    username_required = (
        profile is None or GENERATED_USERNAME.fullmatch(profile.username) is not None
    )
    password_required = user.password_hash is None
    return AccountSetupStatus(
        required=username_required or password_required,
        username_required=username_required,
        password_required=password_required,
    )


async def get_account_setup_status(
    session: AsyncSession,
    principal: AuthPrincipal,
) -> AccountSetupStatus:
    # A request dependency may have already started a read transaction.
    if session.in_transaction():
        return await _status_in_transaction(session, principal)
    async with session.begin():
        return await _status_in_transaction(session, principal)


class AccountSetupService:
    def __init__(
        self,
        *,
        session: AsyncSession,
        password_hasher: Argon2PasswordHasher,
        rate_limiter: RegistrationRateLimiter,
    ) -> None:
        self._session = session
        self._repository = AuthRepository(session)
        self._password_hasher = password_hasher
        self._rate_limiter = rate_limiter

    async def complete(
        self,
        *,
        principal: AuthPrincipal,
        username: str | None,
        password: str | None,
        client_ip: str,
        community: CommunityEngagementService,
    ) -> AccountSetupStatus:
        current = await get_account_setup_status(self._session, principal)
        if not current.required:
            return current

        await self._rate_limiter.check(
            email=principal.email.strip().lower(),
            client_ip=client_ip,
        )
        if current.username_required and username is None:
            raise DomainError(
                code="ACCOUNT_SETUP_USERNAME_REQUIRED",
                message="Choose a username to finish setting up the account.",
                status_code=422,
            )
        if current.password_required and password is None:
            raise DomainError(
                code="ACCOUNT_SETUP_PASSWORD_REQUIRED",
                message="Choose a password to finish setting up the account.",
                status_code=422,
            )
        if not current.username_required and username is not None:
            raise DomainError(
                code="ACCOUNT_SETUP_FIELD_NOT_REQUIRED",
                message="The account username has already been set.",
                status_code=409,
            )
        if not current.password_required and password is not None:
            raise DomainError(
                code="ACCOUNT_SETUP_FIELD_NOT_REQUIRED",
                message="The account password has already been set.",
                status_code=409,
            )

        password_hash = (
            await self._password_hasher.hash(password)
            if current.password_required and password is not None
            else None
        )

        try:
            async with self._session.begin():
                user = await self._repository.get_user_by_id_for_update(
                    principal.user_id
                )
                if (
                    user is None
                    or user.status is not UserStatus.ACTIVE
                    or user.email_verified_at is None
                    or user.account_type is not AccountType.PUBLIC_USER
                ):
                    raise DomainError(
                        code="ACCOUNT_SETUP_NOT_ALLOWED",
                        message="This account cannot complete public account setup.",
                        status_code=403,
                    )

                status = await _status_in_transaction(
                    self._session,
                    principal,
                    user=user,
                )
                if not status.required:
                    return status
                if status.username_required and username is not None:
                    await community.claim_initial_username_in_transaction(
                        principal,
                        username,
                    )
                if status.password_required:
                    if password_hash is None:
                        raise DomainError(
                            code="ACCOUNT_SETUP_PASSWORD_REQUIRED",
                            message=(
                                "Choose a password to finish setting up the account."
                            ),
                            status_code=422,
                        )
                    user.password_hash = password_hash

                await self._session.flush()
                completed_status = await _status_in_transaction(
                    self._session,
                    principal,
                    user=user,
                )
                if completed_status.required:
                    raise DomainError(
                        code="ACCOUNT_SETUP_INCOMPLETE",
                        message=("Complete the remaining account setup fields."),
                        status_code=422,
                    )
                AuditService(self._session).record(
                    actor_user_id=user.id,
                    action="auth.account_setup.completed",
                    resource_type="user",
                    resource_id=str(user.id),
                    before={"required": True},
                    after={"required": False},
                )
                return completed_status
        except IntegrityError as exc:
            await self._session.rollback()
            raise CommunityConflictError() from exc


__all__ = [
    "AccountSetupService",
    "AccountSetupStatus",
    "NO_ACCOUNT_SETUP",
    "get_account_setup_status",
]
