from datetime import datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, SecretStr, field_validator

from app.modules.auth.models import AccountType


class RegisterRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    email: EmailStr
    password: Annotated[SecretStr, Field(min_length=12, max_length=128)]
    account_type: AccountType = Field(alias="accountType")
    referral_code: Annotated[
        str | None,
        Field(alias="referralCode", min_length=8, max_length=32),
    ] = None
    referral_click_id: UUID | None = Field(default=None, alias="referralClickId")


INTERNAL_ACCOUNT_ROLES = ("MODERATOR", "DATA_MANAGER")
INTERNAL_MANAGED_ROLES = frozenset(INTERNAL_ACCOUNT_ROLES)
STAFF_ACCOUNT_STATUSES = ("ACTIVE", "SUSPENDED", "DISABLED")
StaffAccountRole = Literal["MODERATOR", "DATA_MANAGER"]
StaffAccountStatus = Literal["ACTIVE", "SUSPENDED", "DISABLED"]
StaffInvitationStatus = Literal["PENDING", "ACCEPTED", "REVOKED", "EXPIRED"]


class StaffAccountUpdateRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    role: StaffAccountRole | None = None
    status: Literal["ACTIVE", "SUSPENDED", "DISABLED"] | None = None


class PrivilegedActionRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    action: Literal["ROLE_CHANGE"]
    requested_role: (
        Literal[
            "MODERATOR",
            "SUPER_ADMIN",
            "DATA_MANAGER",
        ]
        | None
    ) = Field(default=None, alias="requestedRole")
    reason: Annotated[str, Field(min_length=10, max_length=500)]


class PrivilegedActionData(BaseModel):
    model_config = ConfigDict(
        extra="forbid", populate_by_name=True, serialize_by_alias=True
    )

    id: UUID
    target_user_id: UUID = Field(alias="targetUserId")
    action: Literal["ROLE_CHANGE", "MFA_RECOVERY"]
    status: Literal["PENDING", "APPROVED", "REJECTED", "EXPIRED"]
    requested_role: str | None = Field(default=None, alias="requestedRole")
    requested_by_user_id: UUID = Field(alias="requestedByUserId")
    approved_by_user_id: UUID | None = Field(default=None, alias="approvedByUserId")
    reason: str
    expires_at: datetime = Field(alias="expiresAt")
    resolved_at: datetime | None = Field(default=None, alias="resolvedAt")


class StaffAccountData(BaseModel):
    model_config = ConfigDict(
        extra="forbid", populate_by_name=True, serialize_by_alias=True
    )

    id: UUID
    email: EmailStr
    role: str
    status: StaffAccountStatus
    created_at: datetime | None = Field(default=None, alias="createdAt")
    last_login_at: datetime | None = Field(default=None, alias="lastLoginAt")


class StaffPermissionReplaceRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    permissions: Annotated[list[str], Field(max_length=100)]
    expected_version: Annotated[int, Field(alias="expectedVersion", ge=0)]
    reason: Annotated[str, Field(min_length=10, max_length=500)]


class StaffPermissionData(BaseModel):
    model_config = ConfigDict(
        extra="forbid", populate_by_name=True, serialize_by_alias=True
    )

    user_id: UUID = Field(alias="userId")
    permissions: tuple[str, ...]
    version: int


class StaffInvitationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    email: EmailStr
    role: StaffAccountRole
    organization_id: UUID | None = Field(default=None, alias="organizationId")


class EmployeeInvitationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr


class TestApplicantInvitationRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr


class StaffInvitationAcceptRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    invitation_token: Annotated[
        SecretStr,
        Field(alias="invitationToken", min_length=32, max_length=512),
    ]
    id_token: Annotated[
        str,
        Field(alias="idToken", min_length=100, max_length=16_384),
    ]


class StaffInvitationData(BaseModel):
    model_config = ConfigDict(
        extra="forbid", populate_by_name=True, serialize_by_alias=True
    )

    id: UUID
    email: EmailStr
    role: str
    organization_id: UUID | None = Field(default=None, alias="organizationId")
    status: StaffInvitationStatus
    expires_at: datetime = Field(alias="expiresAt")
    created_at: datetime | None = Field(default=None, alias="createdAt")
    is_test_account: bool = Field(default=False, alias="isTestAccount")


class StaffInvitationAcceptedData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["ACTIVE"]


class StaffInvitationDecisionData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["ACCEPTED", "DECLINED"]


class ApplicantUpgradeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    account_type: AccountType = Field(alias="accountType")


class VerifyEmailRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    token: Annotated[str, Field(min_length=32, max_length=256)]


class RegistrationAcceptedData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str


class EmailVerifiedData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["verified"]


class LoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    email: EmailStr
    password: Annotated[SecretStr, Field(min_length=1, max_length=128)]
    device_name: Annotated[
        str | None,
        Field(alias="deviceName", max_length=255),
    ] = None


class AccountSetupData(BaseModel):
    model_config = ConfigDict(
        extra="forbid", populate_by_name=True, serialize_by_alias=True
    )

    required: bool = False
    username_required: bool = Field(default=False, alias="usernameRequired")
    password_required: bool = Field(default=False, alias="passwordRequired")


class AuthUserData(BaseModel):
    model_config = ConfigDict(
        extra="forbid", populate_by_name=True, serialize_by_alias=True
    )

    id: UUID
    email: EmailStr
    roles: tuple[str, ...]
    permissions: tuple[str, ...]
    account_type: AccountType | None = Field(alias="accountType")
    is_employee: bool = Field(default=False, alias="isEmployee")
    is_test_account: bool = Field(default=False, alias="isTestAccount")
    account_setup: AccountSetupData = Field(
        default_factory=AccountSetupData, alias="accountSetup"
    )


class CompleteAccountSetupRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    username: Annotated[
        str | None,
        Field(
            min_length=3,
            max_length=24,
            pattern=r"^[A-Za-z0-9]+(?:_[A-Za-z0-9]+)*$",
        ),
    ] = None
    password: Annotated[
        SecretStr | None,
        Field(min_length=12, max_length=128),
    ] = None

    @field_validator("username")
    @classmethod
    def normalize_username(cls, value: str | None) -> str | None:
        return value.lower() if value is not None else None


class UsernameLoginRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")
    username: str = Field(min_length=3, max_length=64, pattern=r"^[A-Za-z0-9_-]+$")
    password: SecretStr = Field(min_length=1, max_length=128)


class LoginData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    user: AuthUserData


class FirebaseExchangeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    id_token: Annotated[
        str,
        Field(alias="idToken", min_length=100, max_length=16_384),
    ]
    account_type: AccountType = Field(alias="accountType")
    next_path: Annotated[
        str | None,
        Field(alias="next", max_length=512),
    ] = None
    referral_code: Annotated[
        str | None,
        Field(alias="referralCode", min_length=8, max_length=32),
    ] = None
    referral_click_id: UUID | None = Field(default=None, alias="referralClickId")


class FirebaseVerificationEmailRequest(BaseModel):
    next: str | None = None

    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    id_token: Annotated[
        str,
        Field(alias="idToken", min_length=100, max_length=16_384),
    ]


class AuthStatusData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["active", "refreshed", "logged_out", "revoked"]


class AuthSessionData(BaseModel):
    model_config = ConfigDict(
        alias_generator=lambda name: "".join(
            word.capitalize() if index else word
            for index, word in enumerate(name.split("_"))
        ),
        populate_by_name=True,
        serialize_by_alias=True,
        extra="forbid",
    )

    id: UUID
    device_name: str | None
    user_agent: str | None
    created_at: datetime
    expires_at: datetime
    is_current: bool


class ForgotPasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    email: EmailStr


class ResetPasswordRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", populate_by_name=True)

    token: Annotated[str, Field(min_length=32, max_length=256)]
    new_password: Annotated[
        SecretStr,
        Field(alias="newPassword", min_length=12, max_length=128),
    ]


class PasswordResetAcceptedData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    message: str


class PasswordResetData(BaseModel):
    model_config = ConfigDict(extra="forbid")

    status: Literal["password_reset"]
