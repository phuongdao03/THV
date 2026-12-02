from collections.abc import Mapping
from dataclasses import dataclass, field
from datetime import datetime
from uuid import UUID

from app.modules.dossiers.models import DossierStatus
from app.modules.reviews.models import (
    ReviewAssignmentStatus,
    ReviewAssistanceRequestStatus,
    ReviewFindingAction,
    ReviewFindingSeverity,
    ReviewRecommendation,
    SimilarityCaseDisposition,
    SimilarityCaseStatus,
    SimilaritySignalType,
)


@dataclass(frozen=True, slots=True)
class ReviewFinding:
    id: UUID
    severity: ReviewFindingSeverity
    criterion: str
    evidence_media_ids: tuple[UUID, ...]
    title: str
    description: str
    action: ReviewFindingAction


@dataclass(frozen=True, slots=True)
class DossierTransitionView:
    dossier_id: UUID
    status: DossierStatus


@dataclass(frozen=True, slots=True)
class AdminReviewDossierSummaryView:
    dossier_id: UUID
    dossier_code: str
    dossier_title: str
    status: DossierStatus
    version_no: int
    submitted_at: datetime | None
    assignment_count: int


@dataclass(frozen=True, slots=True)
class AdminReviewDossierPage:
    items: tuple[AdminReviewDossierSummaryView, ...]
    total: int


@dataclass(frozen=True, slots=True)
class ReviewAssignmentView:
    id: UUID
    dossier_id: UUID
    dossier_version_id: UUID
    reviewer_user_id: UUID
    assigned_by: UUID
    due_at: datetime | None
    status: ReviewAssignmentStatus
    conflict_declared_at: datetime | None
    conflict_reason: str | None


@dataclass(frozen=True, slots=True)
class ReviewAssistanceRequestView:
    id: UUID
    assignment_id: UUID
    requested_by_user_id: UUID
    requested_reviewer_count: int
    reason: str
    status: ReviewAssistanceRequestStatus
    created_at: datetime
    reviewed_by_user_id: UUID | None
    decision_reason: str | None
    reviewed_at: datetime | None


@dataclass(frozen=True, slots=True)
class AdminReviewAssistanceRequestView:
    request: ReviewAssistanceRequestView
    requester_email: str


@dataclass(frozen=True, slots=True)
class ReviewDraft:
    truth_score: int | None = None
    transparency_score: int | None = None
    ownership_score: int | None = None
    professionalism_score: int | None = None
    respect_score: int | None = None
    criterion_comments: Mapping[str, str] = field(default_factory=dict)
    criterion_evidence: Mapping[str, tuple[UUID, ...]] = field(default_factory=dict)
    findings: tuple[ReviewFinding, ...] = ()
    checklist_answers: Mapping[str, bool] = field(default_factory=dict)
    applicant_feedback: str | None = None
    recommendation: ReviewRecommendation | None = None
    private_note: str | None = None
    gate_answers: Mapping[str, Mapping[str, object]] = field(default_factory=dict)
    specialist_answers: Mapping[str, Mapping[str, object]] = field(default_factory=dict)
    criterion_verdicts: Mapping[str, Mapping[str, object]] = field(default_factory=dict)
    evidence_assessments: Mapping[str, Mapping[str, object]] = field(
        default_factory=dict
    )


@dataclass(frozen=True, slots=True)
class CompletionIssue:
    code: str
    section: str
    field: str
    message: str
    entity_id: str | None = None
    label: str | None = None
    severity: str = "error"
    blocking: bool = True
    resolved: bool = False


@dataclass(frozen=True, slots=True)
class ReviewReadiness:
    ready_to_submit: bool
    issues: tuple[CompletionIssue, ...]

    @property
    def blocking_count(self) -> int:
        return len(self.issues)


@dataclass(frozen=True, slots=True)
class ReviewView:
    id: UUID
    assignment_id: UUID
    truth_score: int | None
    transparency_score: int | None
    ownership_score: int | None
    professionalism_score: int | None
    respect_score: int | None
    total_score: int | None
    rubric_version: str | None
    specialist_score: int | None
    recommendation: ReviewRecommendation | None
    criterion_comments: Mapping[str, str]
    criterion_evidence: Mapping[str, tuple[UUID, ...]]
    findings: tuple[ReviewFinding, ...]
    checklist_answers: Mapping[str, bool]
    applicant_feedback: str | None
    private_note: str | None
    gate_answers: Mapping[str, Mapping[str, object]]
    specialist_answers: Mapping[str, Mapping[str, object]]
    evidence_assessments: Mapping[str, Mapping[str, object]]
    submitted_at: datetime | None
    criterion_verdicts: Mapping[str, Mapping[str, object]] = field(default_factory=dict)
    draft_token: str = ""
    readiness: ReviewReadiness | None = None


@dataclass(frozen=True, slots=True)
class AdminReviewAssignmentView:
    assignment: ReviewAssignmentView
    reviewer_email: str
    review: ReviewView | None


@dataclass(frozen=True, slots=True)
class AdminReviewDossierDetailView(AdminReviewDossierSummaryView):
    canonical_hash: str
    snapshot_json: Mapping[str, object]
    assignments: tuple[AdminReviewAssignmentView, ...]
    assistance_requests: tuple[AdminReviewAssistanceRequestView, ...] = ()
    workflow_progress: Mapping[str, object] | None = None


@dataclass(frozen=True, slots=True)
class ReviewAssignmentSummaryView:
    assignment: ReviewAssignmentView
    dossier_code: str
    dossier_title: str
    version_no: int
    submitted_at: datetime | None = None


@dataclass(frozen=True, slots=True)
class ReviewAssignmentPage:
    items: tuple[ReviewAssignmentSummaryView, ...]
    total: int


@dataclass(frozen=True, slots=True)
class ReviewAssignmentDetailView:
    assignment: ReviewAssignmentView
    dossier_code: str
    dossier_title: str
    version_no: int
    canonical_hash: str | None
    snapshot_json: Mapping[str, object] | None
    review: ReviewView | None
    submitted_at: datetime | None = None
    readiness: ReviewReadiness | None = None
    assistance_requests: tuple[ReviewAssistanceRequestView, ...] = ()
    workflow_progress: Mapping[str, object] | None = None


@dataclass(frozen=True, slots=True)
class SimilarityAssetSummary:
    dossier_id: UUID
    dossier_code: str
    dossier_title: str
    version_no: int
    evidence_media_ids: tuple[UUID, ...]


@dataclass(frozen=True, slots=True)
class SimilarityCaseView:
    id: UUID
    left_dossier_version_id: UUID
    right_dossier_version_id: UUID
    left_asset: SimilarityAssetSummary | None
    right_asset: SimilarityAssetSummary | None
    signal_type: SimilaritySignalType
    text_score: float | None
    image_distance: int | None
    policy_version: str
    status: SimilarityCaseStatus
    assigned_reviewer_user_id: UUID | None
    disposition: SimilarityCaseDisposition | None
    resolution_reason: str | None
    created_at: datetime
    assigned_at: datetime | None
    resolved_at: datetime | None


@dataclass(frozen=True, slots=True)
class SimilarityCasePage:
    items: tuple[SimilarityCaseView, ...]
    total: int
