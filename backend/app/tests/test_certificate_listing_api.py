from datetime import UTC, datetime
from uuid import UUID, uuid4

from fastapi.testclient import TestClient

from app.main import create_application
from app.modules.auth.dependencies import get_current_principal
from app.modules.auth.session_service import AuthPrincipal
from app.modules.blockchain.models import CertificateVersionStatus
from app.modules.certificates.dependencies import (
    get_certificate_service,
    get_certificate_version_service,
)
from app.modules.certificates.types import CertificateVersionView
from app.modules.public.publication_dependencies import get_public_work_editor_service


def test_certificate_listing_requires_csrf_before_calling_editor() -> None:
    app = create_application()
    called = False

    def forbidden_service() -> None:
        nonlocal called
        called = True

    principal = AuthPrincipal(
        user_id=uuid4(),
        session_id=uuid4(),
        roles=("SUPER_ADMIN",),
        email="admin@example.test",
    )
    app.dependency_overrides[get_current_principal] = lambda: principal
    app.dependency_overrides[get_public_work_editor_service] = forbidden_service
    with TestClient(app) as client:
        response = client.patch(
            f"/api/v1/admin/certificates/{UUID(int=1)}/listing",
            json={"expectedWorkVersion": 1, "showCertificate": True},
        )
        assert response.status_code == 403
        assert not called


def test_issued_content_correction_requires_csrf() -> None:
    app = create_application()
    called = False

    def forbidden_service() -> None:
        nonlocal called
        called = True

    principal = AuthPrincipal(
        user_id=uuid4(),
        session_id=uuid4(),
        roles=("SUPER_ADMIN",),
        email="admin@example.test",
    )
    app.dependency_overrides[get_current_principal] = lambda: principal
    app.dependency_overrides[get_certificate_version_service] = forbidden_service
    with TestClient(app) as client:
        response = client.post(
            f"/api/v1/admin/certificates/{UUID(int=1)}/content-corrections",
            json={
                "expectedVersionNo": 1,
                "reason": "Sửa nội dung ghi nhận trên bằng xác lập cũ.",
                "content": {"title": "Tác phẩm", "category": "Danh mục"},
            },
        )
        assert response.status_code == 403
        assert not called


def test_list_certificates_supports_dossier_id_and_version_qr_payload() -> None:
    app = create_application()
    principal = AuthPrincipal(
        user_id=uuid4(),
        session_id=uuid4(),
        roles=("USER",),
        email="owner@example.test",
    )
    target_dossier_id = uuid4()
    certificate_id = uuid4()

    class StubCertificateService:
        def __init__(self) -> None:
            self.dossier_id: UUID | None = None

        async def list(
            self,
            _principal: AuthPrincipal,
            *,
            dossier_id: UUID | None = None,
            page: int,
            page_size: int,
        ) -> tuple[tuple[object, ...], int]:
            self.dossier_id = dossier_id
            return (), 0

    class StubCertificateVersionService:
        async def list_history(
            self,
            _principal: AuthPrincipal,
            _certificate_id: UUID,
        ) -> tuple[CertificateVersionView, ...]:
            return (
                CertificateVersionView(
                    id=uuid4(),
                    certificate_id=_certificate_id,
                    version_no=1,
                    dossier_version_id=uuid4(),
                    predecessor_version_id=None,
                    status=CertificateVersionStatus.ACTIVE,
                    change_reason=None,
                    requested_by=None,
                    requested_at=None,
                    decided_by=None,
                    decided_at=None,
                    rejection_reason=None,
                    metadata_hash="a" * 64,
                    blockchain_transaction_id=None,
                    pdf_ready=True,
                    created_at=datetime(2026, 8, 1, tzinfo=UTC),
                    qr_payload="https://decu.tinhhoaviet.org.vn/verify/v1-token",
                ),
            )

    cert_service = StubCertificateService()
    app.dependency_overrides[get_current_principal] = lambda: principal
    app.dependency_overrides[get_certificate_service] = lambda: cert_service
    app.dependency_overrides[get_certificate_version_service] = lambda: (
        StubCertificateVersionService()
    )
    with TestClient(app) as client:
        listed = client.get(f"/api/v1/certificates?dossierId={target_dossier_id}")
        assert listed.status_code == 200
        assert cert_service.dossier_id == target_dossier_id

        versions = client.get(f"/api/v1/certificates/{certificate_id}/versions")
        assert versions.status_code == 200
        assert (
            versions.json()["data"][0]["qrPayload"]
            == "https://decu.tinhhoaviet.org.vn/verify/v1-token"
        )
