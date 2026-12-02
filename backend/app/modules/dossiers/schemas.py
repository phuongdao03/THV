from datetime import datetime
from typing import Annotated, Any, Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    JsonValue,
    field_validator,
    model_validator,
)

from app.modules.dossiers.models import (
    DocumentHashAdjudicationAction,
    DossierStatus,
    DossierVisibility,
    EvidenceVisibility,
)


def _camel(name: str) -> str:
    first, *rest = name.split("_")
    return first + "".join(part.capitalize() for part in rest)


class DossierSchema(BaseModel):
    model_config = ConfigDict(
        alias_generator=_camel,
        populate_by_name=True,
        serialize_by_alias=True,
        extra="forbid",
        from_attributes=True,
    )


class PreparationValuesData(DossierSchema):
    title: Annotated[str, Field(max_length=255)] = ""
    summary: Annotated[str, Field(max_length=10_000)] = ""
    visibility: DossierVisibility = DossierVisibility.PRIVATE


class PreparationPayloadData(DossierSchema):
    dossier_type_version_id: UUID | None = None
    step: Annotated[int, Field(ge=0, le=3)] = 0
    values: PreparationValuesData
    form_data: dict[str, JsonValue] = Field(default_factory=dict, max_length=128)


class PreparationWriteData(DossierSchema):
    owner_user_id: UUID
    expected_revision: Annotated[int, Field(ge=0)]
    payload: PreparationPayloadData


class PreparationStateData(DossierSchema):
    owner_user_id: UUID
    revision: int
    payload: PreparationPayloadData | None
    updated_at: datetime | None


class CreateDossierRequest(DossierSchema):
    preparation_revision: Annotated[int | None, Field(ge=1)] = None
    category_id: UUID
    organization_id: UUID | None = None
    title: Annotated[str, Field(min_length=1, max_length=255)]
    slug: Annotated[
        str | None,
        Field(max_length=280, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$"),
    ] = None
    summary: Annotated[str | None, Field(max_length=10_000)] = None
    visibility: DossierVisibility = DossierVisibility.PRIVATE
    dossier_type_version_id: UUID | None = None
    form_data: dict[str, Any] | None = None

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class PatchDossierRequest(DossierSchema):
    category_id: UUID | None = None
    organization_id: UUID | None = None
    title: Annotated[str | None, Field(min_length=1, max_length=255)] = None
    slug: Annotated[
        str | None,
        Field(max_length=280, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$"),
    ] = None
    summary: Annotated[str | None, Field(max_length=10_000)] = None
    visibility: DossierVisibility | None = None
    form_data: dict[str, Any] | None = None

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @model_validator(mode="after")
    def validate_patch(self) -> "PatchDossierRequest":
        if not self.model_fields_set:
            raise ValueError("At least one dossier field is required.")
        for field_name in ("category_id", "title", "visibility", "form_data"):
            if (
                field_name in self.model_fields_set
                and getattr(self, field_name) is None
            ):
                raise ValueError(f"{field_name} cannot be null.")
        return self


class DossierClaimData(DossierSchema):
    id: UUID
    criterion_key: Annotated[str, Field(min_length=1, max_length=64)]
    statement: Annotated[str, Field(min_length=1, max_length=2_000)]
    evidence_media_ids: Annotated[list[UUID], Field(max_length=20)] = Field(
        default_factory=list
    )


class ReplaceDossierClaimsRequest(DossierSchema):
    expected_revision: Annotated[int, Field(ge=0)]
    claims: Annotated[list[DossierClaimData], Field(max_length=50)]


class DossierData(DossierSchema):
    id: UUID
    code: str
    owner_user_id: UUID
    organization_id: UUID | None
    category_id: UUID
    dossier_type_id: UUID | None
    dossier_type_version_id: UUID | None
    form_data: dict[str, Any]
    title: str
    slug: str | None
    summary: str | None
    status: DossierStatus
    visibility: DossierVisibility
    current_version_no: int
    submitted_at: datetime | None
    created_at: datetime
    updated_at: datetime
    can_edit: bool
    submission_fee_policy_mode: str = "LEGACY"
    submission_fee_test_exempted: bool = False
    submission_fee_required: bool = False
    submission_fee_paid_at: datetime | None = None
    submission_fee_waived_at: datetime | None = None
    is_test: bool = False
    claims: tuple[DossierClaimData, ...] = ()
    claims_revision: int = 0


class DossierSummaryData(DossierSchema):
    total: int
    action_needed: int
    in_progress: int
    completed: int
    by_status: dict[str, int]


class DossierWorkflowHistoryData(DossierSchema):
    from_status: DossierStatus
    to_status: DossierStatus
    created_at: datetime
    note: None = None


class DossierWorkflowProgressData(DossierSchema):
    status: DossierStatus
    submission_fee_policy_mode: str
    submission_fee_required: bool
    submission_fee_paid_at: datetime | None
    submission_fee_waived_at: datetime | None
    submission_fee_test_exempted: bool
    is_test: bool
    history: tuple[DossierWorkflowHistoryData, ...]


class SubmissionFeeQuoteData(DossierSchema):
    fee_required: bool
    fee_available: bool = True
    amount_minor: int
    currency: str
    description: str
    policy_id: UUID | None = None
    policy_version_no: int | None = None
    fee_waived: bool = False
    gross_amount_minor: int | None = None
    waiver_amount_minor: int | None = None
    waiver_reason: str | None = None


class DossierTypeVersionData(DossierSchema):
    id: UUID
    dossier_type_id: UUID
    version_no: int
    definition: dict[str, Any] = Field(alias="schema")


class DossierTypeData(DossierSchema):
    id: UUID
    category_id: UUID
    code: str
    name: str
    is_active: bool
    current_version: DossierTypeVersionData


class CreateDossierTypeRequest(DossierSchema):
    category_id: UUID
    code: Annotated[
        str,
        Field(min_length=2, max_length=64, pattern=r"^[A-Za-z][A-Za-z0-9_]+$"),
    ]
    name: Annotated[str, Field(min_length=1, max_length=255)]
    definition: dict[str, Any] = Field(alias="schema")


class CreateDossierTypeVersionRequest(DossierSchema):
    definition: dict[str, Any] = Field(alias="schema")


class DossierActionData(DossierSchema):
    status: Literal["deleted", "removed"]


class CreateEvidenceRequest(DossierSchema):
    media_asset_id: UUID
    evidence_type: Annotated[
        str,
        Field(min_length=2, max_length=64, pattern=r"^[A-Z][A-Z0-9_]+$"),
    ]
    evidence_role: Annotated[
        str | None,
        Field(min_length=2, max_length=64, pattern=r"^[A-Z][A-Z0-9_]+$"),
    ] = None
    access_scope: EvidenceVisibility | None = None
    title: Annotated[str, Field(min_length=1, max_length=255)]
    description: Annotated[str | None, Field(max_length=10_000)] = None
    issued_at: datetime | None = None
    display_order: Annotated[int, Field(ge=0)] = 0
    is_public: bool | None = None

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class PatchEvidenceRequest(DossierSchema):
    evidence_type: Annotated[
        str | None,
        Field(min_length=2, max_length=64, pattern=r"^[A-Z][A-Z0-9_]+$"),
    ] = None
    evidence_role: Annotated[
        str | None,
        Field(min_length=2, max_length=64, pattern=r"^[A-Z][A-Z0-9_]+$"),
    ] = None
    access_scope: EvidenceVisibility | None = None
    title: Annotated[str | None, Field(min_length=1, max_length=255)] = None
    description: Annotated[str | None, Field(max_length=10_000)] = None
    issued_at: datetime | None = None
    display_order: Annotated[int | None, Field(ge=0)] = None
    is_public: bool | None = None

    @field_validator("title", mode="before")
    @classmethod
    def strip_title(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value

    @model_validator(mode="after")
    def validate_patch(self) -> "PatchEvidenceRequest":
        if not self.model_fields_set:
            raise ValueError("At least one evidence field is required.")
        for field_name in (
            "evidence_type",
            "evidence_role",
            "access_scope",
            "title",
            "display_order",
            "is_public",
        ):
            if (
                field_name in self.model_fields_set
                and getattr(self, field_name) is None
            ):
                raise ValueError(f"{field_name} cannot be null.")
        return self


class EvidenceData(DossierSchema):
    id: UUID
    dossier_id: UUID
    dossier_version_id: UUID | None
    media_asset_id: UUID
    evidence_type: str
    evidence_role: str | None
    access_scope: EvidenceVisibility
    title: str
    description: str | None
    issued_at: datetime | None
    display_order: int
    is_public: bool
    filename: str
    mime_type: str
    bytes: int
    sha256: str


class DocumentRuleData(DossierSchema):
    key: str
    label: str
    document_type: str
    required: bool
    allowed_mime_types: tuple[str, ...]
    max_bytes: int
    max_count: int
    default_visibility: EvidenceVisibility


class DossierDetailData(DossierData):
    claim_criteria: tuple[dict[str, str], ...] = ()
    evidences: tuple[EvidenceData, ...]
    document_rules: tuple[DocumentRuleData, ...]


class DossierVersionData(DossierSchema):
    id: UUID
    dossier_id: UUID
    version_no: int
    snapshot_json: dict[str, object]
    canonical_hash: Annotated[str, Field(pattern=r"^[0-9a-f]{64}$")]
    submitted_by: UUID
    submitted_at: datetime | None


class DossierStatusHistoryData(DossierSchema):
    id: UUID
    dossier_id: UUID
    from_status: DossierStatus
    to_status: DossierStatus
    actor_user_id: UUID
    reason_code: str | None
    note: str | None
    created_at: datetime


class SubmissionData(DossierSchema):
    dossier: DossierData
    version: DossierVersionData


class CreateDocumentHashOverrideRequest(DossierSchema):
    media_asset_id: UUID
    reason: Annotated[str, Field(min_length=10, max_length=1000)]

    @field_validator("reason", mode="before")
    @classmethod
    def strip_reason(cls, value: object) -> object:
        return value.strip() if isinstance(value, str) else value


class DocumentHashAdjudicationData(DossierSchema):
    id: UUID
    dossier_id: UUID
    media_asset_id: UUID
    action: DocumentHashAdjudicationAction
    created_at: datetime
