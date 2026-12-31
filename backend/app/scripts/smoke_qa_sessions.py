"""Exercise two isolated viewer sessions against the disposable local Compose stack."""

from secrets import token_urlsafe
from uuid import uuid4

import httpx

EMULATOR = "http://127.0.0.1:9099"
AUTH_API = "http://127.0.0.1:8000/api/v1/auth"
ACCOUNTS = "/identitytoolkit.googleapis.com/v1/accounts"
EMULATOR_PROJECT = "/emulator/v1/projects/cns-local"


def create_session(
    emulator: httpx.Client,
    backend: httpx.Client,
    *,
    account_type: str,
    expected_role: str,
) -> str:
    email = f"qa-{uuid4().hex}@example.com"
    credentials = {
        "email": email,
        "password": token_urlsafe(24),
        "returnSecureToken": True,
    }
    signup = emulator.post(f"{ACCOUNTS}:signUp?key=local", json=credentials)
    signup.raise_for_status()
    emulator.post(
        f"{ACCOUNTS}:sendOobCode?key=local",
        json={"requestType": "VERIFY_EMAIL", "idToken": signup.json()["idToken"]},
    ).raise_for_status()

    pending_codes = emulator.get(f"{EMULATOR_PROJECT}/oobCodes")
    pending_codes.raise_for_status()
    verification_code = next(
        item["oobCode"]
        for item in pending_codes.json()["oobCodes"]
        if item["email"] == email and item["requestType"] == "VERIFY_EMAIL"
    )
    emulator.post(
        f"{ACCOUNTS}:update?key=local",
        json={"oobCode": verification_code},
    ).raise_for_status()
    signin = emulator.post(f"{ACCOUNTS}:signInWithPassword?key=local", json=credentials)
    signin.raise_for_status()
    exchange = backend.post(
        "/firebase/exchange",
        json={"idToken": signin.json()["idToken"], "accountType": account_type},
    )
    exchange.raise_for_status()
    user = exchange.json()["data"]["user"]
    assert user["email"] == email and user["roles"] == [expected_role]
    user_id: str = user["id"]
    return user_id


def current_user(client: httpx.Client) -> str:
    response = client.get("/me")
    response.raise_for_status()
    user_id: str = response.json()["data"]["id"]
    return user_id


def main() -> None:
    with (
        httpx.Client(base_url=EMULATOR, trust_env=False, timeout=15) as emulator,
        httpx.Client(base_url=AUTH_API, trust_env=False, timeout=15) as first,
        httpx.Client(base_url=AUTH_API, trust_env=False, timeout=15) as second,
        httpx.Client(base_url=AUTH_API, trust_env=False, timeout=15) as applicant,
    ):
        emulator.get(f"{EMULATOR_PROJECT}/config").raise_for_status()
        assert first.get("/me").status_code == 401
        first_user = create_session(
            emulator, first, account_type="PUBLIC_USER", expected_role="VIEWER"
        )
        second_user = create_session(
            emulator, second, account_type="PUBLIC_USER", expected_role="VIEWER"
        )
        applicant_user = create_session(
            emulator,
            applicant,
            account_type="INDIVIDUAL_APPLICANT",
            expected_role="USER",
        )
        assert len({first_user, second_user, applicant_user}) == 3
        assert current_user(first) == first_user
        assert current_user(second) == second_user
        assert current_user(applicant) == applicant_user

        csrf = first.cookies.get("cns_csrf")
        assert csrf is not None
        first.post("/logout", headers={"X-CSRF-Token": csrf}).raise_for_status()
        assert first.get("/me").status_code == 401
        assert current_user(second) == second_user
    print("PASS: guest access, isolated Firebase viewer/applicant sessions, logout")


if __name__ == "__main__":
    main()
