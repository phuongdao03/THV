"""Branded verification mail for Firebase password accounts."""

import re
from typing import Protocol
from urllib.parse import parse_qsl, quote, unquote, urlencode, urlsplit

from app.core.errors import DomainError
from app.modules.auth.firebase_admin_gateway import FirebaseAdminError
from app.modules.auth.rate_limit import RegistrationRateLimiter
from app.modules.notifications.email import EmailGateway, EmailMessage, render_email


def _email_destination(value: str | None) -> str | None:
    if not value or len(value) > 512 or not value.startswith("/") or "#" in value:
        return None
    if re.search(r"%(?![a-fA-F0-9]{2})", value):
        return None
    try:
        # FirebaseExchangeRequest limits the serialized next path to 512 characters.
        if len(quote(value, safe="/?:@-._~!$&()*+,;=%[]")) > 512:
            return None
        decoded = unquote(value, errors="strict")
        if decoded.startswith("//") or re.search(r"[\\\x00-\x1f\x7f]", decoded):
            return None
        query = urlsplit(value).query
        if any(
            key.lower()
            in {
                "token",
                "oobcode",
                "idtoken",
                "access_token",
                "refresh_token",
                "code",
                "next",
            }
            for key, _ in parse_qsl(query, keep_blank_values=True)
        ):
            return None
    except ValueError:
        return None
    return value


class VerificationIdentityGateway(Protocol):
    async def unverified_password_email(self, id_token: str) -> str: ...

    async def branded_email_verification_link(
        self, email: str, *, app_base_url: str
    ) -> str: ...


class FirebaseVerificationEmailService:
    def __init__(
        self,
        *,
        identity: VerificationIdentityGateway,
        email_gateway: EmailGateway,
        rate_limiter: RegistrationRateLimiter,
        app_base_url: str,
    ) -> None:
        self._identity = identity
        self._email_gateway = email_gateway
        self._rate_limiter = rate_limiter
        self._app_base_url = app_base_url

    async def send(
        self, *, id_token: str, client_ip: str, destination: str | None = None
    ) -> None:
        try:
            email = await self._identity.unverified_password_email(id_token)
        except FirebaseAdminError as exc:
            raise DomainError(
                code="EMAIL_VERIFICATION_IDENTITY_INVALID",
                message="Verification identity is invalid.",
                status_code=400,
            ) from exc
        await self._rate_limiter.check(email=email, client_ip=client_ip)
        try:
            action_url = await self._identity.branded_email_verification_link(
                email, app_base_url=self._app_base_url
            )
            safe_next = _email_destination(destination)
            if safe_next:
                action_url += "&" + urlencode({"next": safe_next})
            text, html = render_email(
                title="Xác minh email của bạn",
                body=(
                    "Chào bạn, cảm ơn bạn đã tạo tài khoản Đề cử Tinh Hoa Việt. "
                    "Vui lòng xác minh địa chỉ email để hoàn tất đăng ký. "
                    "Nếu bạn không tạo tài khoản, hãy bỏ qua thư này."
                ),
                action_url=action_url,
                action_label="Xác minh email",
            )
            await self._email_gateway.send(
                EmailMessage(
                    to=email,
                    subject="Xác minh tài khoản Đề cử Tinh Hoa Việt",
                    text=text,
                    html=html,
                )
            )
        except Exception as exc:
            raise DomainError(
                code="EMAIL_VERIFICATION_UNAVAILABLE",
                message="Verification email service is unavailable.",
                status_code=503,
            ) from exc
