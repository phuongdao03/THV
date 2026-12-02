from dataclasses import dataclass
from datetime import datetime
from uuid import UUID

from app.modules.blockchain.models import (
    BlockchainTransactionStatus,
    CertificateStatus,
    CertificateVersionStatus,
)
from app.modules.public.models import PublicationStatus, PublicWorkVisibility


@dataclass(frozen=True, slots=True)
class CertificateView:
    id: UUID
    certificate_number: str
    dossier_id: UUID
    dossier_code: str
    asset_title: str
    category_name: str
    current_version_no: int
    status: CertificateStatus
    issued_at: datetime
    expires_at: datetime | None
    pdf_ready: bool
    network: str | None
    contract_address: str | None
    transaction_hash: str | None
    blockchain_status: BlockchainTransactionStatus | None
    confirmations: int


@dataclass(frozen=True, slots=True)
class CertificateDetailView:
    certificate: CertificateView
    metadata: dict[str, object]
    metadata_hash: str
    qr_payload: str


@dataclass(frozen=True, slots=True)
class AdminCertificateView:
    certificate: CertificateView
    public_work_id: UUID | None
    public_slug: str | None
    publication_status: PublicationStatus | None
    visibility: PublicWorkVisibility | None
    is_discoverable: bool
    show_certificate: bool = True
    public_work_version: int | None = None


@dataclass(frozen=True, slots=True)
class CertificateCorrectionCandidateView:
    id: UUID
    certificate_number: str
    dossier_code: str
    asset_title: str
    current_version_no: int
    blockchain_status: BlockchainTransactionStatus | None
    has_transaction_hash: bool


@dataclass(frozen=True, slots=True)
class CertificateVersionView:
    id: UUID
    certificate_id: UUID
    version_no: int
    dossier_version_id: UUID
    predecessor_version_id: UUID | None
    status: CertificateVersionStatus
    change_reason: str | None
    requested_by: UUID | None
    requested_at: datetime | None
    decided_by: UUID | None
    decided_at: datetime | None
    rejection_reason: str | None
    metadata_hash: str
    blockchain_transaction_id: UUID | None
    pdf_ready: bool
    created_at: datetime
    qr_payload: str | None = None
    content: dict[str, str] | None = None
