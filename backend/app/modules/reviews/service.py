import hashlib
import json
from collections.abc import Callable, Mapping
from dataclasses import asdict, replace
from datetime import UTC, datetime
from uuid import UUID, uuid4

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.outbox import OutboxEvent
from app.modules.audit.service import AuditService
from app.modules.auth.authorization import AuthorizationPolicy, PolicyRequirement
from app.modules.auth.repositories import OutboxRepository
from app.modules.auth.security import OutboxPayloadCipher
from app.modules.auth.session_service import AuthPrincipal
from app.modules.dossiers.models import Dossier, DossierStatus, DossierVersion
from app.modules.dossiers.repository import DossierRepository
from app.modules.reviews.errors import (
    ReviewConflictError,
    ReviewForbiddenError,
    ReviewIncompleteError,
    ReviewNotFoundError,
    ReviewValidationError,
)
from app.modules.reviews.models import (
    Review,
    ReviewAssignment,
    ReviewAssignmentStatus,
    ReviewAssistanceRequest,
    ReviewAssistanceRequestStatus,
    ReviewFindingAction,
    ReviewFindingSeverity,
    ReviewRecommendation,
)
from app.modules.reviews.repository import ReviewRepository
from app.modules.reviews.types import (
    AdminReviewAssignmentView,
    AdminReviewAssistanceRequestView,
    AdminReviewDossierDetailView,
    AdminReviewDossierPage,
    AdminReviewDossierSummaryView,
    CompletionIssue,
    ReviewAssignmentDetailView,
    ReviewAssignmentPage,
    ReviewAssignmentSummaryView,
    ReviewAssignmentView,
    ReviewAssistanceRequestView,
    ReviewDraft,
    ReviewFinding,
    ReviewReadiness,
    ReviewView,
)

ASSIGNMENT_CREATED_EVENT = "review.assignment_created"
REVIEW_COMPLETED_EVENT = "review.completed"
ASSISTANCE_REQUESTED_EVENT = "review.assistance_requested"
ASSISTANCE_RESOLVED_EVENT = "review.assistance_resolved"
ADMIN_ROLES = frozenset({"SUPER_ADMIN"})
REVIEWER_ROLES = frozenset({"MODERATOR"})
ADMIN_REVIEW_DOSSIER_STATUSES = (
    DossierStatus.SUBMITTED,
    DossierStatus.PRECHECK,
    DossierStatus.UNDER_REVIEW,
)
CRITERIA = (
    "truth",
    "transparency",
    "ownership",
    "professionalism",
    "respect",
)
REVIEW_CHECKLIST_KEYS = frozenset(
    {
        "evidence_reviewed",
        "criteria_assessed",
        "findings_recorded",
        "attestation",
    }
)
# Kept as an accepted draft key so reviews saved before the similarity module was
# retired remain readable. It is no longer required to submit a review.
REVIEW_CHECKLIST_LEGACY_KEYS = frozenset({"similarity_checked"})


class ReviewService:
    def __init__(
        self,
        *,
        session: AsyncSession,
        payload_cipher: OutboxPayloadCipher,
        clock: Callable[[], datetime] | None = None,
        uuid_factory: Callable[[], UUID] | None = None,
    ) -> None:
        self._session = session
        self._reviews = ReviewRepository(session)
        self._dossiers = DossierRepository(session)
        self._outbox = OutboxRepository(session)
        self._audit_service = AuditService(session)
        self._payload_cipher = payload_cipher
        self._clock = clock or (lambda: datetime.now(UTC))
        self._uuid_factory = uuid_factory or uuid4

    async def list_admin_dossiers(
        self,
        principal: AuthPrincipal,
        *,
        status: DossierStatus | None,
        page: int,
        page_size: int,
    ) -> AdminReviewDossierPage:
        self._require_admin(principal)
        if page < 1 or page_size < 1 or page_size > 100:
            raise ReviewValidationError("Review queue pagination is invalid.")
        if status is not None and status not in ADMIN_REVIEW_DOSSIER_STATUSES:
            raise ReviewValidationError("Review queue status is invalid.")
        async with self._session.begin():
            rows, total = await self._reviews.list_admin_dossiers(
                status=status,
                allowed_statuses=ADMIN_REVIEW_DOSSIER_STATUSES,
                offset=(page - 1) * page_size,
                limit=page_size,
            )
            items = tuple(
                self._admin_dossier_summary(dossier, version, assignment_count)
                for dossier, version, assignment_count in rows
            )
        return AdminReviewDossierPage(items=items, total=total)

    async def get_admin_dossier(
        self,
        principal: AuthPrincipal,
        dossier_id: UUID,
    ) -> AdminReviewDossierDetailView:
        self._require_admin(principal)
        async with self._session.begin():
            row = await self._reviews.get_admin_dossier(
                dossier_id,
                allowed_statuses=ADMIN_REVIEW_DOSSIER_STATUSES,
            )
            if row is None:
                raise ReviewNotFoundError("Review dossier was not found.")
            dossier, version, assignment_count = row
            assignment_rows = await self._reviews.list_admin_assignments(version.id)
            assistance_rows = await self._reviews.list_admin_assistance_requests(
                version.id
            )
            summary = self._admin_dossier_summary(dossier, version, assignment_count)
            return AdminReviewDossierDetailView(
                dossier_id=summary.dossier_id,
                dossier_code=summary.dossier_code,
                dossier_title=summary.dossier_title,
                status=summary.status,
                version_no=summary.version_no,
                submitted_at=summary.submitted_at,
                assignment_count=summary.assignment_count,
                canonical_hash=version.canonical_hash,
                snapshot_json=version.snapshot_json,
                workflow_progress=await self._workflow_progress(dossier),
                assignments=tuple(
                    AdminReviewAssignmentView(
                        assignment=self._assignment_view(assignment),
                        reviewer_email=reviewer.email,
                        review=self._review_view(review)
                        if review is not None
                        else None,
                    )
                    for assignment, reviewer, review in assignment_rows
                ),
                assistance_requests=tuple(
                    AdminReviewAssistanceRequestView(
                        request=self._assistance_request_view(request),
                        requester_email=requester.email,
                    )
                    for request, requester in assistance_rows
                ),
            )

    @classmethod
    def _admin_dossier_summary(
        cls,
        dossier: Dossier,
        version: DossierVersion,
        assignment_count: int,
    ) -> AdminReviewDossierSummaryView:
        return AdminReviewDossierSummaryView(
            dossier_id=dossier.id,
            dossier_code=dossier.code,
            dossier_title=cls._snapshot_title(
                version.snapshot_json, fallback=dossier.title
            ),
            status=dossier.status,
            version_no=version.version_no,
            submitted_at=dossier.submitted_at,
            assignment_count=assignment_count,
        )

    async def assign_reviewers(
        self,
        principal: AuthPrincipal,
        dossier_id: UUID,
        *,
        reviewer_user_ids: tuple[UUID, ...],
        due_at: datetime | None,
    ) -> tuple[ReviewAssignmentView, ...]:
        self._require_admin(principal)
        reviewer_ids = self._reviewer_ids(reviewer_user_ids)
        normalized_due_at = self._due_at(due_at)
        try:
            async with self._session.begin():
                dossier = await self._dossiers.get_by_id(
                    dossier_id,
                    for_update=True,
                )
                if dossier is None:
                    raise ReviewNotFoundError("Dossier was not found.")
                if (
                    dossier.submission_fee_required
                    and dossier.submission_fee_paid_at is None
                    and dossier.submission_fee_waived_at is None
                ):
                    raise ReviewConflictError(
                        "The submission fee must be paid before reviewer assignment."
                    )
                if (
                    dossier.status is not DossierStatus.UNDER_REVIEW
                    or dossier.current_version_no <= 0
                ):
                    raise ReviewConflictError(
                        "Reviewers can be assigned only to the current "
                        "UNDER_REVIEW dossier version."
                    )
                version = await self._dossiers.get_version(
                    dossier.id,
                    dossier.current_version_no,
                )
                if version is None:
                    raise ReviewConflictError(
                        "The current dossier version could not be found."
                    )

                assignments: list[ReviewAssignment] = []
                for reviewer_id in reviewer_ids:
                    reviewer = await self._reviews.get_active_reviewer(reviewer_id)
                    if reviewer is None:
                        raise ReviewValidationError(
                            "Every assignee must be an active reviewer."
                        )
                    if reviewer.id == dossier.owner_user_id:
                        raise ReviewValidationError(
                            "A dossier owner cannot review their own dossier."
                        )
                    if await self._reviews.get_active_assignment(
                        reviewer.id,
                        version.id,
                    ):
                        raise ReviewConflictError(
                            "Reviewer already has an active assignment "
                            "for this version."
                        )
                    assignment = ReviewAssignment(
                        id=self._uuid_factory(),
                        dossier_id=dossier.id,
                        dossier_version_id=version.id,
                        reviewer_user_id=reviewer.id,
                        assigned_by=principal.user_id,
                        due_at=normalized_due_at,
                        status=ReviewAssignmentStatus.IN_PROGRESS,
                    )
                    self._reviews.add_assignment(assignment)
                    self._add_assignment_event(assignment)
                    assignments.append(assignment)
                await self._session.flush()
                result = tuple(self._assignment_view(item) for item in assignments)
                self._audit_assignment(
                    principal.user_id,
                    dossier_id,
                    assignment_count=len(result),
                )
        except IntegrityError as exc:
            raise ReviewConflictError(
                "Reviewer already has an active assignment for this version."
            ) from exc
        return result

    async def request_assistance(
        self,
        principal: AuthPrincipal,
        assignment_id: UUID,
        *,
        reason: str,
        requested_reviewer_count: int,
    ) -> ReviewAssistanceRequestView:
        self._require_reviewer(principal)
        normalized_reason = self._assistance_reason(reason)
        normalized_count = self._requested_reviewer_count(requested_reviewer_count)
        try:
            async with self._session.begin():
                assignment = await self._owned_assignment(
                    principal,
                    assignment_id,
                    for_update=True,
                )
                if assignment.status is not ReviewAssignmentStatus.IN_PROGRESS:
                    raise ReviewConflictError(
                        "Only an in-progress assignment can request assistance."
                    )
                if await self._reviews.get_pending_assistance_request(assignment.id):
                    raise ReviewConflictError(
                        "An assistance request is already pending for this assignment."
                    )
                request = ReviewAssistanceRequest(
                    id=self._uuid_factory(),
                    assignment_id=assignment.id,
                    requested_by_user_id=principal.user_id,
                    requested_reviewer_count=normalized_count,
                    reason=normalized_reason,
                    status=ReviewAssistanceRequestStatus.PENDING,
                    created_at=self._clock(),
                )
                self._reviews.add_assistance_request(request)
                self._add_assistance_requested_event(request, assignment)
                await self._session.flush()
                result = self._assistance_request_view(request)
                self._audit_assistance(
                    "review.assistance_requested",
                    principal.user_id,
                    request.id,
                    after={"requested_reviewer_count": normalized_count},
                )
        except IntegrityError as exc:
            raise ReviewConflictError(
                "An assistance request is already pending for this assignment."
            ) from exc
        return result

    async def approve_assistance_request(
        self,
        principal: AuthPrincipal,
        request_id: UUID,
        *,
        reviewer_user_ids: tuple[UUID, ...],
        due_at: datetime | None,
    ) -> ReviewAssistanceRequestView:
        self._require_admin(principal)
        reviewer_ids = self._reviewer_ids(reviewer_user_ids)
        normalized_due_at = self._due_at(due_at)
        async with self._session.begin():
            request = await self._reviews.get_assistance_request(
                request_id,
                for_update=True,
            )
            if request is None:
                raise ReviewNotFoundError("Assistance request was not found.")
            if request.status is not ReviewAssistanceRequestStatus.PENDING:
                raise ReviewConflictError(
                    "Assistance request has already been resolved."
                )
            if len(reviewer_ids) != request.requested_reviewer_count:
                raise ReviewValidationError(
                    "Reviewer count must match the assistance request."
                )
            assignment = await self._reviews.get_assignment(
                request.assignment_id,
                for_update=True,
            )
            if assignment is None:
                raise ReviewNotFoundError("Review assignment was not found.")
            if assignment.status is not ReviewAssignmentStatus.IN_PROGRESS:
                raise ReviewConflictError(
                    "The requesting assignment is no longer in progress."
                )
            dossier = await self._dossiers.get_by_id(
                assignment.dossier_id,
                for_update=True,
            )
            if (
                dossier is None
                or dossier.status is not DossierStatus.UNDER_REVIEW
                or dossier.current_version_no <= 0
            ):
                raise ReviewConflictError(
                    "Reviewers can be added only to the current UNDER_REVIEW "
                    "dossier version."
                )
            version = await self._dossiers.get_version(
                dossier.id,
                dossier.current_version_no,
            )
            if version is None or version.id != assignment.dossier_version_id:
                raise ReviewConflictError(
                    "The assistance request does not match the current dossier version."
                )
            for reviewer_id in reviewer_ids:
                reviewer = await self._reviews.get_active_reviewer(reviewer_id)
                if reviewer is None:
                    raise ReviewValidationError(
                        "Every assignee must be an active reviewer."
                    )
                if reviewer.id == dossier.owner_user_id:
                    raise ReviewValidationError(
                        "A dossier owner cannot review their own dossier."
                    )
                if await self._reviews.get_active_assignment(reviewer.id, version.id):
                    raise ReviewConflictError(
                        "Reviewer already has an active assignment for this version."
                    )
                new_assignment = ReviewAssignment(
                    id=self._uuid_factory(),
                    dossier_id=dossier.id,
                    dossier_version_id=version.id,
                    reviewer_user_id=reviewer.id,
                    assigned_by=principal.user_id,
                    due_at=normalized_due_at,
                    status=ReviewAssignmentStatus.IN_PROGRESS,
                )
                self._reviews.add_assignment(new_assignment)
                self._add_assignment_event(new_assignment)
            request.status = ReviewAssistanceRequestStatus.APPROVED
            request.reviewed_by_user_id = principal.user_id
            request.reviewed_at = self._clock()
            self._add_assistance_resolved_event(request, assignment)
            await self._session.flush()
            result = self._assistance_request_view(request)
            self._audit_assistance(
                "review.assistance_approved",
                principal.user_id,
                request.id,
                after={"assignment_count": len(reviewer_ids)},
            )
        return result

    async def decline_assistance_request(
        self,
        principal: AuthPrincipal,
        request_id: UUID,
        *,
        reason: str,
    ) -> ReviewAssistanceRequestView:
        self._require_admin(principal)
        normalized_reason = self._assistance_reason(reason)
        async with self._session.begin():
            request = await self._reviews.get_assistance_request(
                request_id,
                for_update=True,
            )
            if request is None:
                raise ReviewNotFoundError("Assistance request was not found.")
            if request.status is not ReviewAssistanceRequestStatus.PENDING:
                raise ReviewConflictError(
                    "Assistance request has already been resolved."
                )
            assignment = await self._reviews.get_assignment(request.assignment_id)
            if assignment is None:
                raise ReviewNotFoundError("Review assignment was not found.")
            request.status = ReviewAssistanceRequestStatus.DECLINED
            request.reviewed_by_user_id = principal.user_id
            request.reviewed_at = self._clock()
            request.decision_reason = normalized_reason
            self._add_assistance_resolved_event(request, assignment)
            await self._session.flush()
            result = self._assistance_request_view(request)
            self._audit_assistance(
                "review.assistance_declined",
                principal.user_id,
                request.id,
            )
        return result

    async def list_assignments(
        self,
        principal: AuthPrincipal,
        *,
        status: ReviewAssignmentStatus | None,
        page: int,
        page_size: int,
    ) -> ReviewAssignmentPage:
        self._require_reviewer(principal)
        if page < 1 or page_size < 1 or page_size > 100:
            raise ReviewValidationError("Review pagination is invalid.")
        async with self._session.begin():
            rows, total = await self._reviews.list_owned_assignments(
                principal.user_id,
                status=status,
                offset=(page - 1) * page_size,
                limit=page_size,
            )
            items = tuple(
                ReviewAssignmentSummaryView(
                    assignment=self._assignment_view(assignment),
                    dossier_code=dossier.code,
                    dossier_title=self._snapshot_title(
                        version.snapshot_json,
                        fallback=dossier.title,
                    ),
                    version_no=version.version_no,
                    submitted_at=dossier.submitted_at,
                )
                for assignment, dossier, version in rows
            )
        return ReviewAssignmentPage(items=items, total=total)

    async def get_assignment(
        self,
        principal: AuthPrincipal,
        assignment_id: UUID,
    ) -> ReviewAssignmentDetailView:
        self._require_reviewer(principal)
        async with self._session.begin():
            assignment = await self._owned_assignment(
                principal,
                assignment_id,
            )
            dossier = await self._dossiers.get_by_id(assignment.dossier_id)
            version = await self._reviews.get_version(assignment.dossier_version_id)
            if dossier is None or version is None:
                raise ReviewNotFoundError()
            review = await self._reviews.get_review(assignment.id)
            assistance_requests = (
                await self._reviews.list_assistance_requests_for_assignment(
                    assignment.id
                )
            )
            can_view_sensitive = assignment.status in (
                ReviewAssignmentStatus.IN_PROGRESS,
                ReviewAssignmentStatus.SUBMITTED,
            )
            return ReviewAssignmentDetailView(
                assignment=self._assignment_view(assignment),
                dossier_code=dossier.code,
                dossier_title=self._snapshot_title(
                    version.snapshot_json,
                    fallback=dossier.title,
                ),
                version_no=version.version_no,
                submitted_at=dossier.submitted_at,
                workflow_progress=(
                    await self._workflow_progress(dossier)
                    if can_view_sensitive
                    else None
                ),
                canonical_hash=(version.canonical_hash if can_view_sensitive else None),
                snapshot_json=(version.snapshot_json if can_view_sensitive else None),
                review=self._review_view(review) if review is not None else None,
                readiness=(
                    self._verdict_readiness(review, version.snapshot_json)
                    if assignment.status is ReviewAssignmentStatus.IN_PROGRESS
                    else None
                ),
                assistance_requests=tuple(
                    self._assistance_request_view(request)
                    for request in assistance_requests
                ),
            )

    async def _workflow_progress(self, dossier: Dossier) -> dict[str, object]:
        history = await self._dossiers.list_status_history(dossier.id)
        return {
            "status": dossier.status.value,
            "submissionFeePolicyMode": dossier.submission_fee_policy_mode,
            "submissionFeeRequired": dossier.submission_fee_required,
            "submissionFeePaidAt": dossier.submission_fee_paid_at.isoformat()
            if dossier.submission_fee_paid_at
            else None,
            "submissionFeeWaivedAt": dossier.submission_fee_waived_at.isoformat()
            if dossier.submission_fee_waived_at
            else None,
            "submissionFeeTestExempted": (
                (dossier.submission_fee_snapshot or {}).get("waiverReason")
                == "TEST_SUBMISSION_FEE_EXEMPTION"
            ),
            "isTest": dossier.is_test,
            # Do not expose actors or internal history notes through reviewer access.
            "history": [
                {
                    "fromStatus": item.from_status.value,
                    "toStatus": item.to_status.value,
                    "createdAt": item.created_at.isoformat(),
                    "note": None,
                }
                for item in history
            ],
        }

    async def declare_conflict(
        self,
        principal: AuthPrincipal,
        assignment_id: UUID,
        *,
        has_conflict: bool,
        reason: str | None,
    ) -> ReviewAssignmentView:
        self._require_reviewer(principal)
        normalized_reason = self._conflict_reason(has_conflict, reason)
        async with self._session.begin():
            assignment = await self._owned_assignment(
                principal,
                assignment_id,
                for_update=True,
            )
            if assignment.status is not ReviewAssignmentStatus.ASSIGNED:
                raise ReviewConflictError(
                    "Conflict declaration has already been completed."
                )
            assignment.conflict_declared_at = self._clock()
            assignment.conflict_reason = normalized_reason
            assignment.status = (
                ReviewAssignmentStatus.CONFLICTED
                if has_conflict
                else ReviewAssignmentStatus.IN_PROGRESS
            )
            await self._session.flush()
            result = self._assignment_view(assignment)
            self._audit_review(
                "review.conflict_declared",
                principal.user_id,
                assignment_id,
            )
        return result

    async def save_draft(
        self,
        principal: AuthPrincipal,
        assignment_id: UUID,
        draft: ReviewDraft,
        *,
        expected_draft_token: str | None = None,
    ) -> ReviewView:
        self._require_reviewer(principal)
        validated = self._validated_draft(draft)
        async with self._session.begin():
            assignment = await self._owned_assignment(
                principal,
                assignment_id,
                for_update=True,
            )
            if assignment.status is not ReviewAssignmentStatus.IN_PROGRESS:
                raise ReviewConflictError(
                    "Only an in-progress assignment accepts draft changes."
                )
            version = await self._editable_version(assignment)
            self._validate_evidence_references(validated, version.snapshot_json)
            self._validate_specialist_answers(validated, version.snapshot_json)
            review = await self._reviews.get_review(
                assignment.id,
                for_update=True,
            )
            current_token = (
                self._review_view(review).draft_token if review is not None else "new"
            )
            if (
                expected_draft_token is not None
                and expected_draft_token != current_token
            ):
                raise ReviewConflictError(
                    "Review draft changed in another session. Reload before saving."
                )
            if review is None:
                review = Review(
                    id=self._uuid_factory(),
                    assignment_id=assignment.id,
                )
                self._reviews.add_review(review)
            previous_assessments = review.evidence_assessments or {}
            self._apply_draft(review, validated)
            self._attribute_verifications(
                review, previous_assessments, principal.user_id
            )
            rubric = self._rubric_from_snapshot(version.snapshot_json)
            review.rubric_version = (
                str(rubric["version"]) if rubric is not None else None
            )
            review.specialist_score = self._specialist_score(
                review, rubric, require_complete=False
            )
            await self._session.flush()
            result = replace(
                self._review_view(review),
                readiness=self._verdict_readiness(review, version.snapshot_json),
            )
            self._audit_review(
                "review.draft_saved",
                principal.user_id,
                assignment_id,
            )
        return result

    async def submit_review(
        self,
        principal: AuthPrincipal,
        assignment_id: UUID,
        *,
        expected_draft_token: str | None = None,
    ) -> ReviewView:
        self._require_reviewer(principal)
        async with self._session.begin():
            assignment = await self._owned_assignment(
                principal,
                assignment_id,
                for_update=True,
            )
            if assignment.status is not ReviewAssignmentStatus.IN_PROGRESS:
                raise ReviewConflictError(
                    "Only an in-progress assignment can be submitted."
                )
            review = await self._reviews.get_review(
                assignment.id,
                for_update=True,
            )
            version = await self._editable_version(assignment)
            rubric = self._rubric_from_snapshot(version.snapshot_json)
            if expected_draft_token is not None and expected_draft_token != (
                self._review_view(review).draft_token if review is not None else "new"
            ):
                raise ReviewConflictError(
                    "Review draft changed in another session. Reload before submitting."
                )
            readiness = self._verdict_readiness(review, version.snapshot_json)
            if readiness is not None and readiness.issues:
                raise ReviewIncompleteError(readiness)
            if review is None:
                raise ReviewValidationError(
                    "A complete draft is required before submission."
                )
            if readiness is not None:
                review.specialist_score = None
                review.total_score = None
            else:
                self._validate_complete_evidence_assessments(
                    review, version.snapshot_json
                )
                if any(
                    answer.get("outcome") == "UNASSESSED"
                    for answer in (review.gate_answers or {}).values()
                ):
                    raise ReviewValidationError(
                        "Every rubric gate requires an assessment."
                    )
                scores = self._complete_scores(review)
                review.specialist_score = self._specialist_score(
                    review, rubric, require_complete=True
                )
                self._validate_specialist_decision(review, rubric)
                review.total_score = sum(scores)
            review.submitted_at = self._clock()
            assignment.status = ReviewAssignmentStatus.SUBMITTED
            self._add_review_completed_event(assignment)
            await self._session.flush()
            result = self._review_view(review)
            self._audit_review(
                "review.submitted",
                principal.user_id,
                assignment_id,
            )
        return result

    async def _editable_version(self, assignment: ReviewAssignment) -> DossierVersion:
        dossier = await self._dossiers.get_by_id(assignment.dossier_id, for_update=True)
        version = await self._reviews.get_version(assignment.dossier_version_id)
        if dossier is None or version is None:
            raise ReviewNotFoundError()
        if version.version_no != dossier.current_version_no:
            raise ReviewConflictError(
                "This assessment is for an earlier dossier version."
            )
        return version

    def _add_assignment_event(self, assignment: ReviewAssignment) -> None:
        encrypted = self._payload_cipher.encrypt(
            {
                "assignment_id": str(assignment.id),
                "dossier_id": str(assignment.dossier_id),
                "recipient_user_id": str(assignment.reviewer_user_id),
            },
            event_type=ASSIGNMENT_CREATED_EVENT,
            aggregate_id=assignment.id,
        )
        self._outbox.add(
            OutboxEvent(
                event_type=ASSIGNMENT_CREATED_EVENT,
                aggregate_type="review_assignment",
                aggregate_id=assignment.id,
                payload_ciphertext=encrypted.ciphertext,
                payload_nonce=encrypted.nonce,
                key_id=encrypted.key_id,
                occurred_at=self._clock(),
            )
        )

    def _add_review_completed_event(self, assignment: ReviewAssignment) -> None:
        encrypted = self._payload_cipher.encrypt(
            {
                "assignment_id": str(assignment.id),
                "dossier_id": str(assignment.dossier_id),
            },
            event_type=REVIEW_COMPLETED_EVENT,
            aggregate_id=assignment.id,
        )
        self._outbox.add(
            OutboxEvent(
                event_type=REVIEW_COMPLETED_EVENT,
                aggregate_type="review_assignment",
                aggregate_id=assignment.id,
                payload_ciphertext=encrypted.ciphertext,
                payload_nonce=encrypted.nonce,
                key_id=encrypted.key_id,
                occurred_at=self._clock(),
            )
        )

    def _add_assistance_requested_event(
        self,
        request: ReviewAssistanceRequest,
        assignment: ReviewAssignment,
    ) -> None:
        encrypted = self._payload_cipher.encrypt(
            {
                "request_id": str(request.id),
                "dossier_id": str(assignment.dossier_id),
            },
            event_type=ASSISTANCE_REQUESTED_EVENT,
            aggregate_id=request.id,
        )
        self._outbox.add(
            OutboxEvent(
                event_type=ASSISTANCE_REQUESTED_EVENT,
                aggregate_type="review_assistance_request",
                aggregate_id=request.id,
                payload_ciphertext=encrypted.ciphertext,
                payload_nonce=encrypted.nonce,
                key_id=encrypted.key_id,
                occurred_at=self._clock(),
            )
        )

    def _add_assistance_resolved_event(
        self,
        request: ReviewAssistanceRequest,
        assignment: ReviewAssignment,
    ) -> None:
        encrypted = self._payload_cipher.encrypt(
            {
                "request_id": str(request.id),
                "dossier_id": str(assignment.dossier_id),
                "assignment_id": str(assignment.id),
                "recipient_user_id": str(request.requested_by_user_id),
                "status": request.status.value,
            },
            event_type=ASSISTANCE_RESOLVED_EVENT,
            aggregate_id=request.id,
        )
        self._outbox.add(
            OutboxEvent(
                event_type=ASSISTANCE_RESOLVED_EVENT,
                aggregate_type="review_assistance_request",
                aggregate_id=request.id,
                payload_ciphertext=encrypted.ciphertext,
                payload_nonce=encrypted.nonce,
                key_id=encrypted.key_id,
                occurred_at=self._clock(),
            )
        )

    async def _owned_assignment(
        self,
        principal: AuthPrincipal,
        assignment_id: UUID,
        *,
        for_update: bool = False,
    ) -> ReviewAssignment:
        assignment = await self._reviews.get_owned_assignment(
            assignment_id,
            principal.user_id,
            for_update=for_update,
        )
        if assignment is None:
            raise ReviewNotFoundError()
        return assignment

    @staticmethod
    def _snapshot_title(
        snapshot: dict[str, object],
        *,
        fallback: str,
    ) -> str:
        dossier = snapshot.get("dossier")
        if isinstance(dossier, dict):
            title = dossier.get("title")
            if isinstance(title, str) and title:
                return title
        return fallback

    @staticmethod
    def _conflict_reason(
        has_conflict: bool,
        reason: str | None,
    ) -> str | None:
        normalized = reason.strip() if reason is not None else ""
        if has_conflict and (not normalized or len(normalized) > 2_000):
            raise ReviewValidationError(
                "Conflict reason must contain between 1 and 2000 characters."
            )
        if not has_conflict and normalized:
            raise ReviewValidationError(
                "Conflict reason must be empty when no conflict exists."
            )
        return normalized or None

    @classmethod
    def _validated_draft(cls, draft: ReviewDraft) -> ReviewDraft:
        scores = (
            draft.truth_score,
            draft.transparency_score,
            draft.ownership_score,
            draft.professionalism_score,
            draft.respect_score,
        )
        for score in scores:
            if score is not None and (
                isinstance(score, bool) or score < 0 or score > 20
            ):
                raise ReviewValidationError(
                    "Every provided 5T score must be between 0 and 20."
                )
        if set(draft.criterion_comments) - set(CRITERIA):
            raise ReviewValidationError("Criterion comment key is invalid.")
        comments: dict[str, str] = {}
        for criterion, comment in draft.criterion_comments.items():
            normalized = comment.strip()
            if len(normalized) > 2_000:
                raise ReviewValidationError(
                    "Criterion comments cannot exceed 2000 characters."
                )
            comments[criterion] = normalized
        if set(draft.criterion_evidence) - set(CRITERIA):
            raise ReviewValidationError("Criterion evidence key is invalid.")
        criterion_evidence: dict[str, tuple[UUID, ...]] = {}
        for criterion, media_ids in draft.criterion_evidence.items():
            values = tuple(media_ids)
            if (
                len(values) > 10
                or len(values) != len(set(values))
                or any(not isinstance(media_id, UUID) for media_id in values)
            ):
                raise ReviewValidationError("Criterion evidence is invalid.")
            criterion_evidence[criterion] = values
        if len(draft.findings) > 20:
            raise ReviewValidationError("A review can contain at most 20 findings.")
        findings = tuple(cls._validated_finding(item) for item in draft.findings)
        if len({item.id for item in findings}) != len(findings):
            raise ReviewValidationError("Finding identifiers must be unique.")
        if set(draft.checklist_answers) - (
            REVIEW_CHECKLIST_KEYS | REVIEW_CHECKLIST_LEGACY_KEYS
        ):
            raise ReviewValidationError("Review checklist key is invalid.")
        checklist_answers: dict[str, bool] = {}
        for key, answer in draft.checklist_answers.items():
            if not isinstance(answer, bool):
                raise ReviewValidationError("Review checklist answers must be boolean.")
            checklist_answers[key] = answer
        applicant_feedback = (
            draft.applicant_feedback.strip()
            if draft.applicant_feedback is not None
            else ""
        )
        if len(applicant_feedback) > 2_000:
            raise ReviewValidationError(
                "Applicant feedback cannot exceed 2000 characters."
            )
        private_note = (
            draft.private_note.strip() if draft.private_note is not None else ""
        )
        if len(private_note) > 5_000:
            raise ReviewValidationError("Private note cannot exceed 5000 characters.")
        return ReviewDraft(
            truth_score=draft.truth_score,
            transparency_score=draft.transparency_score,
            ownership_score=draft.ownership_score,
            professionalism_score=draft.professionalism_score,
            respect_score=draft.respect_score,
            criterion_comments=comments,
            criterion_evidence=criterion_evidence,
            findings=findings,
            checklist_answers=checklist_answers,
            applicant_feedback=applicant_feedback or None,
            recommendation=draft.recommendation,
            private_note=private_note or None,
            gate_answers=cls._validated_answer_map(
                draft.gate_answers, require_score=False
            ),
            specialist_answers=cls._validated_answer_map(
                draft.specialist_answers, require_score=True
            ),
            criterion_verdicts=cls._validated_verdict_map(draft.criterion_verdicts),
            evidence_assessments=cls._validated_evidence_assessments(
                draft.evidence_assessments
            ),
        )

    @staticmethod
    def _validated_evidence_assessments(
        assessments: Mapping[str, Mapping[str, object]],
    ) -> dict[str, dict[str, object]]:
        if len(assessments) > 100:
            raise ReviewValidationError(
                "A review can assess at most 100 evidence files."
            )
        allowed_statuses = {
            "UNREVIEWED",
            "VALID",
            "NEEDS_CLARIFICATION",
            "NOT_RELEVANT",
        }
        result: dict[str, dict[str, object]] = {}
        for raw_media_id, assessment in assessments.items():
            try:
                media_id = str(UUID(raw_media_id))
            except (TypeError, ValueError) as exc:
                raise ReviewValidationError(
                    "Evidence assessment identifier is invalid."
                ) from exc
            if not isinstance(assessment, Mapping):
                raise ReviewValidationError("Evidence assessment is invalid.")
            status = assessment.get("status")
            note = assessment.get("note", "")
            if status not in allowed_statuses or not isinstance(note, str):
                raise ReviewValidationError("Evidence assessment is invalid.")
            normalized_note = note.strip()
            if len(normalized_note) > 1_000:
                raise ReviewValidationError(
                    "Evidence assessment note cannot exceed 1000 characters."
                )
            result[media_id] = {"status": status, "note": normalized_note}
            raw_verification = assessment.get("verification")
            if raw_verification is not None:
                if not isinstance(raw_verification, Mapping):
                    raise ReviewValidationError("Evidence verification is invalid.")
                outcome = raw_verification.get("outcome", "UNVERIFIED")
                if outcome not in {
                    "UNVERIFIED",
                    "VERIFIED",
                    "PARTIAL",
                    "INSUFFICIENT",
                    "CONTRADICTED",
                    "UNVERIFIABLE",
                }:
                    raise ReviewValidationError(
                        "Evidence verification outcome is invalid."
                    )
                verification: dict[str, object] = {"outcome": outcome}
                for key in ("method", "source", "scope", "limitations"):
                    value = raw_verification.get(key, "")
                    if not isinstance(value, str) or len(value.strip()) > 1_000:
                        raise ReviewValidationError(
                            "Evidence verification text must be at most "
                            "1000 characters."
                        )
                    verification[key] = value.strip()
                result[media_id]["verification"] = verification
        return result

    def _attribute_verifications(
        self,
        review: Review,
        previous: Mapping[str, Mapping[str, object]],
        actor_id: UUID,
    ) -> None:
        for media_id, old_assessment in previous.items():
            if media_id not in review.evidence_assessments and isinstance(
                old_assessment.get("verification"), Mapping
            ):
                review.evidence_assessments[media_id] = dict(old_assessment)
        for media_id, assessment in review.evidence_assessments.items():
            verification = assessment.get("verification")
            old = previous.get(media_id, {}).get("verification")
            if not isinstance(verification, dict):
                # Older clients may still save relevance-only records.
                if isinstance(old, Mapping):
                    assessment["verification"] = dict(old)
                continue
            keys = ("outcome", "method", "source", "scope", "limitations")
            if isinstance(old, Mapping) and all(
                old.get(key) == verification.get(key) for key in keys
            ):
                verification["verified_by"] = old.get("verified_by")
                verification["verified_at"] = old.get("verified_at")
            else:
                verification["verified_by"] = str(actor_id)
                verification["verified_at"] = self._clock().isoformat()
                self._audit_service.record(
                    actor_user_id=actor_id,
                    action="review.evidence_verification_changed",
                    resource_type="review_assignment",
                    resource_id=str(review.assignment_id),
                    before={"outcome": old.get("outcome")}
                    if isinstance(old, Mapping)
                    else None,
                    after={"media_id": media_id, "outcome": verification["outcome"]},
                )

    @staticmethod
    def _validated_verdict_map(
        answers: Mapping[str, Mapping[str, object]],
    ) -> dict[str, dict[str, object]]:
        if len(answers) > 10:
            raise ReviewValidationError("A rubric can contain at most 10 conclusions.")
        outcomes = {
            "MEETS",
            "NEEDS_CLARIFICATION",
            "DOES_NOT_MEET",
            "NOT_APPLICABLE",
            "INSUFFICIENT_BASIS",
        }
        result: dict[str, dict[str, object]] = {}
        for key, answer in answers.items():
            if (
                not isinstance(key, str)
                or not key
                or len(key) > 64
                or not isinstance(answer, Mapping)
            ):
                raise ReviewValidationError("Criterion conclusion is invalid.")
            outcome = answer.get("outcome")
            rationale = answer.get("rationale")
            media_ids = answer.get("evidence_media_ids", [])
            if outcome is not None and outcome not in outcomes:
                raise ReviewValidationError("Criterion conclusion is invalid.")
            if not isinstance(rationale, str) or len(rationale.strip()) > 2_000:
                raise ReviewValidationError(
                    "Criterion rationale cannot exceed 2000 characters."
                )
            if not isinstance(media_ids, (list, tuple)):
                raise ReviewValidationError("Criterion evidence is invalid.")
            parsed_ids = tuple(media_ids)
            if (
                len(parsed_ids) > 10
                or len(parsed_ids) != len(set(parsed_ids))
                or any(not isinstance(item, UUID) for item in parsed_ids)
            ):
                raise ReviewValidationError("Criterion evidence is invalid.")
            result[key] = {
                "outcome": outcome,
                "rationale": rationale.strip(),
                "evidence_media_ids": [str(item) for item in parsed_ids],
            }
        return result

    @staticmethod
    def _validated_answer_map(
        answers: Mapping[str, Mapping[str, object]],
        *,
        require_score: bool,
    ) -> dict[str, dict[str, object]]:
        if len(answers) > 10:
            raise ReviewValidationError("A rubric can contain at most 10 answers.")
        result: dict[str, dict[str, object]] = {}
        for key, answer in answers.items():
            if (
                not isinstance(key, str)
                or not key
                or len(key) > 64
                or not isinstance(answer, Mapping)
            ):
                raise ReviewValidationError("Rubric answer is invalid.")
            rationale = answer.get("rationale")
            media_ids = answer.get("evidence_media_ids", [])
            if not isinstance(rationale, str) or len(rationale.strip()) > 2_000:
                raise ReviewValidationError(
                    "Rubric rationale cannot exceed 2000 characters."
                )
            if not isinstance(media_ids, (list, tuple)):
                raise ReviewValidationError("Rubric evidence is invalid.")
            parsed_ids = tuple(media_ids)
            if (
                len(parsed_ids) > 10
                or len(parsed_ids) != len(set(parsed_ids))
                or any(not isinstance(item, UUID) for item in parsed_ids)
            ):
                raise ReviewValidationError("Rubric evidence is invalid.")
            normalized: dict[str, object] = {
                "rationale": rationale.strip(),
                "evidence_media_ids": [str(item) for item in parsed_ids],
            }
            if require_score:
                score = answer.get("score")
                if (
                    not isinstance(score, int)
                    or isinstance(score, bool)
                    or not 0 <= score <= 5
                ):
                    raise ReviewValidationError(
                        "Specialist score must be between 0 and 5."
                    )
                normalized["score"] = score
            else:
                outcome = answer.get("outcome")
                if outcome not in {"UNASSESSED", "PASS", "FAIL", "NOT_APPLICABLE"}:
                    raise ReviewValidationError("Gate outcome is invalid.")
                normalized["outcome"] = outcome
            result[key] = normalized
        return result

    @staticmethod
    def _validated_finding(finding: ReviewFinding) -> ReviewFinding:
        if (
            not isinstance(finding.id, UUID)
            or finding.criterion not in CRITERIA
            or not isinstance(finding.severity, ReviewFindingSeverity)
            or not isinstance(finding.action, ReviewFindingAction)
        ):
            raise ReviewValidationError("Review finding is invalid.")
        evidence_media_ids = tuple(finding.evidence_media_ids)
        if (
            not evidence_media_ids
            or len(evidence_media_ids) > 10
            or len(evidence_media_ids) != len(set(evidence_media_ids))
            or any(not isinstance(item, UUID) for item in evidence_media_ids)
        ):
            raise ReviewValidationError("Finding evidence is invalid.")
        title = " ".join(finding.title.split())
        description = finding.description.strip()
        if not 5 <= len(title) <= 240 or not 20 <= len(description) <= 2_000:
            raise ReviewValidationError("Review finding content is invalid.")
        if (
            finding.severity
            in {ReviewFindingSeverity.HIGH, ReviewFindingSeverity.CRITICAL}
            and finding.action is not ReviewFindingAction.ESCALATE
        ):
            raise ReviewValidationError("High-risk findings must be escalated.")
        return ReviewFinding(
            id=finding.id,
            severity=finding.severity,
            criterion=finding.criterion,
            evidence_media_ids=evidence_media_ids,
            title=title,
            description=description,
            action=finding.action,
        )

    @staticmethod
    def _validate_evidence_references(
        draft: ReviewDraft,
        snapshot: Mapping[str, object],
    ) -> None:
        raw_evidences = snapshot.get("evidences")
        allowed: set[UUID] = set()
        if isinstance(raw_evidences, list):
            for evidence in raw_evidences:
                if not isinstance(evidence, dict):
                    continue
                raw_media_id = evidence.get("mediaAssetId")
                if not isinstance(raw_media_id, str):
                    continue
                try:
                    allowed.add(UUID(raw_media_id))
                except ValueError:
                    continue
        referenced = {
            media_id
            for values in draft.criterion_evidence.values()
            for media_id in values
        }
        referenced.update(
            media_id
            for finding in draft.findings
            for media_id in finding.evidence_media_ids
        )
        referenced.update(UUID(media_id) for media_id in draft.evidence_assessments)
        all_answers = (
            *draft.gate_answers.values(),
            *draft.specialist_answers.values(),
            *draft.criterion_verdicts.values(),
        )
        for answer in all_answers:
            raw_ids = answer.get("evidence_media_ids", [])
            if isinstance(raw_ids, (list, tuple)):
                referenced.update(UUID(str(media_id)) for media_id in raw_ids)
        if not referenced.issubset(allowed):
            raise ReviewValidationError(
                "Evidence references must belong to the locked dossier version."
            )

    @classmethod
    def _validate_complete_evidence_assessments(
        cls, review: Review, snapshot: Mapping[str, object]
    ) -> None:
        issues = cls._evidence_completion_issues(review, snapshot)
        if issues:
            raise ReviewValidationError(issues[0].message)

    @staticmethod
    def _evidence_completion_issues(
        review: Review, snapshot: Mapping[str, object]
    ) -> list[CompletionIssue]:
        issues: list[CompletionIssue] = []
        assessments = review.evidence_assessments or {}
        raw_evidences = snapshot.get("evidences")
        documents = (
            {
                str(item["mediaAssetId"]): str(
                    item.get("title") or item["mediaAssetId"]
                )
                for item in raw_evidences
                if isinstance(item, Mapping)
                and isinstance(item.get("mediaAssetId"), str)
            }
            if isinstance(raw_evidences, list)
            else {}
        )

        for media_id, assessment in assessments.items():
            verification = assessment.get("verification")
            if (
                not isinstance(verification, Mapping)
                or verification.get("outcome") == "UNVERIFIED"
            ):
                continue
            for field in ("method", "source", "scope", "limitations"):
                value = verification.get(field)
                if not isinstance(value, str) or not value.strip():
                    issues.append(
                        CompletionIssue(
                            "VERIFICATION_FIELD_MISSING",
                            "documents",
                            field,
                            (
                                "Content verification requires method, source, scope "
                                "and limitations."
                            ),
                            media_id,
                            documents.get(media_id),
                        )
                    )
        if snapshot.get("schemaVersion") != 2:
            return issues
        if not isinstance(raw_evidences, list):
            issues.append(
                CompletionIssue(
                    "STORED_EVIDENCE_INVALID",
                    "documents",
                    "section",
                    "Stored dossier evidence is invalid.",
                )
            )
            return issues
        assessed = {
            media_id
            for media_id, assessment in assessments.items()
            if isinstance(assessment, Mapping)
            and assessment.get("status")
            in {"VALID", "NEEDS_CLARIFICATION", "NOT_RELEVANT"}
        }
        for media_id in sorted(documents.keys() ^ assessed):
            issues.append(
                CompletionIssue(
                    "DOCUMENT_ASSESSMENT_INCOMPLETE",
                    "documents",
                    "status",
                    (
                        "Every file in this dossier version must be "
                        "assessed before submission."
                    ),
                    media_id,
                    documents.get(media_id),
                )
            )
        for media_id, assessment in assessments.items():
            if (
                isinstance(assessment, Mapping)
                and assessment.get("status") == "NEEDS_CLARIFICATION"
                and len(str(assessment.get("note", "")).strip()) < 10
            ):
                issues.append(
                    CompletionIssue(
                        "DOCUMENT_CLARIFICATION_MISSING",
                        "documents",
                        "note",
                        "Clarification assessments require a short explanation.",
                        media_id,
                        documents.get(media_id),
                    )
                )
        return issues

    @staticmethod
    def _rubric_from_snapshot(
        snapshot: Mapping[str, object],
    ) -> Mapping[str, object] | None:
        dossier = snapshot.get("dossier")
        if not isinstance(dossier, Mapping):
            return None
        dossier_type = dossier.get("dossierType")
        if not isinstance(dossier_type, Mapping):
            return None
        rubric = dossier_type.get("reviewRubric")
        return rubric if isinstance(rubric, Mapping) else None

    @staticmethod
    def _is_verdict_rubric(rubric: Mapping[str, object] | None) -> bool:
        return rubric is not None and rubric.get("assessmentMethod") == "VERDICT"

    @classmethod
    def _validate_specialist_answers(
        cls, draft: ReviewDraft, snapshot: Mapping[str, object]
    ) -> None:
        rubric = cls._rubric_from_snapshot(snapshot)
        if rubric is None:
            if (
                draft.gate_answers
                or draft.specialist_answers
                or draft.criterion_verdicts
            ):
                raise ReviewValidationError(
                    "This dossier version has no specialist rubric."
                )
            return
        gates = rubric.get("gates", [])
        criteria = rubric.get("criteria", [])
        gate_keys = (
            {
                str(item["key"])
                for item in gates
                if isinstance(item, Mapping) and isinstance(item.get("key"), str)
            }
            if isinstance(gates, list)
            else set()
        )
        criterion_keys = (
            {
                str(item["key"])
                for item in criteria
                if isinstance(item, Mapping) and isinstance(item.get("key"), str)
            }
            if isinstance(criteria, list)
            else set()
        )
        answer_keys = (
            set(draft.criterion_verdicts)
            if cls._is_verdict_rubric(rubric)
            else set(draft.specialist_answers)
        )
        if set(draft.gate_answers) - gate_keys or answer_keys - criterion_keys:
            raise ReviewValidationError(
                "Rubric answer key does not belong to this dossier type version."
            )
        if cls._is_verdict_rubric(rubric) and draft.specialist_answers:
            raise ReviewValidationError("Verdict rubrics do not accept scores.")
        if not cls._is_verdict_rubric(rubric) and draft.criterion_verdicts:
            raise ReviewValidationError("Scored rubrics do not accept conclusions.")

    @staticmethod
    def _specialist_score(
        review: Review,
        rubric: Mapping[str, object] | None,
        *,
        require_complete: bool,
    ) -> int | None:
        if rubric is None:
            return None
        if rubric.get("assessmentMethod") == "VERDICT":
            return None
        raw_criteria = rubric.get("criteria")
        if not isinstance(raw_criteria, list):
            raise ReviewValidationError("Stored specialist rubric is invalid.")
        keys = [str(item["key"]) for item in raw_criteria if isinstance(item, Mapping)]
        if set(review.specialist_answers) != set(keys):
            if require_complete:
                raise ReviewValidationError(
                    "All specialist rubric criteria are required."
                )
            return None
        weighted = 0.0
        for criterion in raw_criteria:
            if not isinstance(criterion, Mapping):
                raise ReviewValidationError("Stored specialist rubric is invalid.")
            answer = review.specialist_answers.get(str(criterion["key"]))
            if not isinstance(answer, Mapping):
                raise ReviewValidationError("Stored specialist answer is invalid.")
            score = answer.get("score")
            weight = criterion.get("weight")
            if (
                not isinstance(score, int)
                or isinstance(score, bool)
                or not 0 <= score <= 5
                or not isinstance(weight, int)
                or isinstance(weight, bool)
                or not 0 <= weight <= 100
            ):
                raise ReviewValidationError("Stored specialist rubric is invalid.")
            weighted += score * weight / 5
        return round(weighted)

    @staticmethod
    def _validate_specialist_decision(
        review: Review, rubric: Mapping[str, object] | None
    ) -> None:
        if rubric is None:
            return
        gates = rubric.get("gates", [])
        if not isinstance(gates, list):
            raise ReviewValidationError("Stored specialist rubric is invalid.")
        gate_keys = {str(item["key"]) for item in gates if isinstance(item, Mapping)}
        if set(review.gate_answers) != gate_keys:
            raise ReviewValidationError("All mandatory rubric gates are required.")
        if any(
            not isinstance(answer, Mapping)
            or len(str(answer.get("rationale", "")).strip()) < 20
            for answer in review.gate_answers.values()
        ):
            raise ReviewValidationError("Every rubric gate requires a clear rationale.")
        if review.recommendation is ReviewRecommendation.APPROVE:
            for gate in gates:
                if (
                    not isinstance(gate, Mapping)
                    or gate.get("required", True) is not True
                ):
                    continue
                answer = review.gate_answers.get(str(gate["key"]), {})
                if answer.get("outcome") != "PASS":
                    raise ReviewValidationError(
                        "Every required rubric gate must pass before approval."
                    )
        raw_criteria = rubric.get("criteria", [])
        if not isinstance(raw_criteria, list):
            raise ReviewValidationError("Stored specialist rubric is invalid.")
        criterion_keys = {
            str(item["key"]) for item in raw_criteria if isinstance(item, Mapping)
        }
        if set(review.specialist_answers) != criterion_keys:
            raise ReviewValidationError("All specialist rubric criteria are required.")
        if any(
            not isinstance(answer, Mapping)
            or len(str(answer.get("rationale", "")).strip()) < 20
            or not answer.get("evidence_media_ids")
            for answer in review.specialist_answers.values()
        ):
            raise ReviewValidationError(
                "Every specialist criterion requires a clear rationale and evidence."
            )
        if review.recommendation is ReviewRecommendation.APPROVE:
            thresholds = rubric.get("thresholds")
            if not isinstance(thresholds, Mapping) or review.specialist_score is None:
                raise ReviewValidationError(
                    "Stored specialist rubric threshold is invalid."
                )
            if review.specialist_score < int(thresholds["approveMin"]):
                raise ReviewValidationError(
                    "Specialist score is below the approval threshold."
                )

    @classmethod
    def validate_approval_review(
        cls, review: Review, snapshot: Mapping[str, object]
    ) -> None:
        """Recheck a frozen verdict before council approval, including imported rows."""
        rubric = cls._rubric_from_snapshot(snapshot)
        if rubric is None or not cls._is_verdict_rubric(rubric):
            raise ReviewValidationError("A frozen verdict rubric is required.")
        if review.recommendation is not ReviewRecommendation.APPROVE:
            raise ReviewValidationError(
                "The submitted review does not recommend approval."
            )
        cls._validate_complete_evidence_assessments(review, snapshot)
        cls._validate_verdict_decision(review, rubric)

    @classmethod
    def _verdict_readiness(
        cls, review: Review | None, snapshot: Mapping[str, object]
    ) -> ReviewReadiness | None:
        rubric = cls._rubric_from_snapshot(snapshot)
        if rubric is None or not cls._is_verdict_rubric(rubric):
            return None
        draft = review if review is not None else Review()
        issues = (
            *cls._evidence_completion_issues(draft, snapshot),
            *cls._verdict_completion_issues(draft, rubric),
        )
        return ReviewReadiness(not issues, issues)

    @classmethod
    def _validate_verdict_decision(
        cls, review: Review, rubric: Mapping[str, object]
    ) -> None:
        issues = cls._verdict_completion_issues(review, rubric)
        if issues:
            raise ReviewValidationError(issues[0].message)

    @staticmethod
    def _verdict_completion_issues(
        review: Review, rubric: Mapping[str, object]
    ) -> list[CompletionIssue]:
        issues: list[CompletionIssue] = []
        raw_criteria = rubric.get("criteria")
        raw_gates = rubric.get("gates", [])
        if not isinstance(raw_criteria, list) or not isinstance(raw_gates, list):
            return [
                CompletionIssue(
                    "RUBRIC_INVALID",
                    "report",
                    "section",
                    "Stored verdict rubric is invalid.",
                )
            ]
        criteria = {
            str(item["key"]): item for item in raw_criteria if isinstance(item, Mapping)
        }
        gates = {
            str(item["key"]): item for item in raw_gates if isinstance(item, Mapping)
        }
        verdicts = review.criterion_verdicts or {}
        gate_answers = review.gate_answers or {}
        policy = rubric.get("evidencePolicyVersion") == "2026.1"
        approval_rationales: set[str] = set()
        if verdicts.keys() - criteria.keys():
            issues.append(
                CompletionIssue(
                    "CRITERION_UNKNOWN",
                    "criteria",
                    "section",
                    "Every rubric criterion requires a conclusion.",
                )
            )
        for key, criterion in criteria.items():
            label = str(criterion.get("label", key))

            def add(
                code: str,
                field: str,
                message: str,
                entity_id: str = key,
                entity_label: str = label,
            ) -> None:
                issues.append(
                    CompletionIssue(
                        code, "criteria", field, message, entity_id, entity_label
                    )
                )

            answer = verdicts.get(key)
            if not isinstance(answer, Mapping) or not answer.get("outcome"):
                add(
                    "CRITERION_OUTCOME_MISSING",
                    "outcome",
                    "Every rubric criterion requires a conclusion.",
                )
                continue
            outcome = answer["outcome"]
            rationale = answer.get("rationale")
            evidence_ids = answer.get("evidence_media_ids", [])
            if not isinstance(rationale, str) or len(rationale.strip()) < 20:
                add(
                    "CRITERION_RATIONALE_MISSING",
                    "rationale",
                    "Every rubric criterion requires a clear rationale.",
                )
            if not isinstance(evidence_ids, (list, tuple)):
                add(
                    "CRITERION_EVIDENCE_INVALID",
                    "evidence",
                    "Stored criterion evidence is invalid.",
                )
                continue
            if (
                outcome not in {"NOT_APPLICABLE", "INSUFFICIENT_BASIS"}
                and not evidence_ids
            ):
                add(
                    "CRITERION_EVIDENCE_MISSING",
                    "evidence",
                    "Every applicable rubric criterion requires evidence.",
                )
            if not policy:
                continue
            if outcome == "NOT_APPLICABLE" and not criterion.get(
                "allowNotApplicable", False
            ):
                add(
                    "CRITERION_NOT_APPLICABLE_INVALID",
                    "outcome",
                    "This criterion does not permit not applicable.",
                )
            if outcome != "MEETS":
                continue
            if isinstance(rationale, str):
                normalized = " ".join(rationale.split()).casefold()
                if normalized in approval_rationales:
                    add(
                        "CRITERION_RATIONALE_DUPLICATE",
                        "rationale",
                        (
                            "Approval requires criterion-specific rationales, "
                            "not repeated boilerplate."
                        ),
                    )
                approval_rationales.add(normalized)
            for media_id in evidence_ids:
                assessment = (review.evidence_assessments or {}).get(str(media_id), {})
                if assessment.get("status") != "VALID":
                    add(
                        "CRITERION_EVIDENCE_UNRESOLVED",
                        "evidence",
                        "MEETS requires relevant evidence without open clarification.",
                    )
                    break
                verification = assessment.get("verification")
                outcome_verified = (
                    verification.get("outcome")
                    if isinstance(verification, Mapping)
                    else "UNVERIFIED"
                )
                if outcome_verified in {
                    "INSUFFICIENT",
                    "CONTRADICTED",
                    "UNVERIFIABLE",
                } or (
                    criterion.get("verificationRequired") is True
                    and outcome_verified != "VERIFIED"
                ):
                    add(
                        "CRITERION_VERIFICATION_REQUIRED",
                        "evidence",
                        (
                            "MEETS cannot bypass required or unresolved "
                            "content verification."
                        ),
                    )
                    break

        if gate_answers.keys() - gates.keys():
            issues.append(
                CompletionIssue(
                    "ADMISSION_UNKNOWN",
                    "conditions",
                    "section",
                    "All mandatory rubric gates are required.",
                )
            )
        for key, gate in gates.items():
            label = str(gate.get("label", key))
            answer = gate_answers.get(key)
            if not isinstance(answer, Mapping) or answer.get("outcome") not in {
                "PASS",
                "FAIL",
                "NOT_APPLICABLE",
            }:
                issues.append(
                    CompletionIssue(
                        "ADMISSION_OUTCOME_MISSING",
                        "conditions",
                        "outcome",
                        "Every rubric gate requires an assessment.",
                        key,
                        label,
                    )
                )
                continue
            if len(str(answer.get("rationale", "")).strip()) < 20:
                issues.append(
                    CompletionIssue(
                        "ADMISSION_RATIONALE_MISSING",
                        "conditions",
                        "rationale",
                        "Every rubric gate requires a clear rationale.",
                        key,
                        label,
                    )
                )

        if any(issue.field in {"outcome", "section"} for issue in issues):
            return issues
        outcomes = {str(value.get("outcome")) for value in verdicts.values()}
        if not outcomes or outcomes == {"NOT_APPLICABLE"}:
            issues.append(
                CompletionIssue(
                    "NO_APPLICABLE_CRITERION",
                    "criteria",
                    "section",
                    "At least one rubric criterion must apply.",
                )
            )
            return issues
        required_gate_failed = any(
            gate.get("required", True) is True
            and gate_answers[key].get("outcome") != "PASS"
            for key, gate in gates.items()
        )
        expected = ReviewRecommendation.APPROVE
        if required_gate_failed or "DOES_NOT_MEET" in outcomes:
            expected = ReviewRecommendation.REJECT
        elif outcomes & {"NEEDS_CLARIFICATION", "INSUFFICIENT_BASIS"}:
            expected = ReviewRecommendation.SUPPLEMENT
        if review.recommendation is not expected:
            issues.append(
                CompletionIssue(
                    "REPORT_RECOMMENDATION_MISMATCH",
                    "report",
                    "section",
                    f"Criterion conclusions require recommendation {expected.value}.",
                )
            )
        if policy and expected is ReviewRecommendation.APPROVE:
            for media_id, assessment in (review.evidence_assessments or {}).items():
                verification = assessment.get("verification")
                if (
                    assessment.get("status") != "NOT_RELEVANT"
                    and isinstance(verification, Mapping)
                    and verification.get("outcome") == "CONTRADICTED"
                ):
                    issues.append(
                        CompletionIssue(
                            "DOCUMENT_CONTRADICTION",
                            "documents",
                            "verification",
                            (
                                "Resolve the relevant evidence contradiction "
                                "before approval."
                            ),
                            media_id,
                        )
                    )
        if expected in {
            ReviewRecommendation.SUPPLEMENT,
            ReviewRecommendation.REJECT,
        } and (
            review.applicant_feedback is None
            or len(review.applicant_feedback.strip()) < 20
        ):
            issues.append(
                CompletionIssue(
                    "APPLICANT_FEEDBACK_MISSING",
                    "report",
                    "feedback",
                    "A clear applicant-facing explanation is required.",
                )
            )
        return issues

    @staticmethod
    def _apply_draft(review: Review, draft: ReviewDraft) -> None:
        review.truth_score = draft.truth_score
        review.transparency_score = draft.transparency_score
        review.ownership_score = draft.ownership_score
        review.professionalism_score = draft.professionalism_score
        review.respect_score = draft.respect_score
        review.criterion_comments = dict(draft.criterion_comments)
        review.criterion_evidence = {
            criterion: [str(media_id) for media_id in media_ids]
            for criterion, media_ids in draft.criterion_evidence.items()
        }
        review.findings = [
            {
                "id": str(finding.id),
                "severity": finding.severity.value,
                "criterion": finding.criterion,
                "evidenceMediaIds": [
                    str(media_id) for media_id in finding.evidence_media_ids
                ],
                "title": finding.title,
                "description": finding.description,
                "action": finding.action.value,
            }
            for finding in draft.findings
        ]
        review.checklist_answers = dict(draft.checklist_answers)
        review.applicant_feedback = draft.applicant_feedback
        review.recommendation = draft.recommendation
        review.private_note = draft.private_note
        review.gate_answers = {
            key: dict(value) for key, value in draft.gate_answers.items()
        }
        review.specialist_answers = {
            key: dict(value) for key, value in draft.specialist_answers.items()
        }
        review.criterion_verdicts = {
            key: dict(value) for key, value in draft.criterion_verdicts.items()
        }
        review.evidence_assessments = {
            key: dict(value) for key, value in draft.evidence_assessments.items()
        }
        scores = (
            draft.truth_score,
            draft.transparency_score,
            draft.ownership_score,
            draft.professionalism_score,
            draft.respect_score,
        )
        review.total_score = (
            sum(score for score in scores if score is not None)
            if all(score is not None for score in scores)
            else None
        )

    @classmethod
    def _complete_scores(cls, review: Review) -> tuple[int, ...]:
        scores = cls._review_scores(review)
        if len(scores) != len(CRITERIA):
            raise ReviewValidationError("All five 5T scores are required.")
        if review.recommendation is None:
            raise ReviewValidationError("Review recommendation is required.")
        if set(review.criterion_comments) != set(CRITERIA) or any(
            len(review.criterion_comments[criterion].strip()) < 20
            for criterion in CRITERIA
        ):
            raise ReviewValidationError(
                "A rationale of at least 20 characters is required for every "
                "5T criterion."
            )
        criterion_evidence = cls._criterion_evidence_from_review(review)
        if set(criterion_evidence) != set(CRITERIA) or any(
            not criterion_evidence[criterion] for criterion in CRITERIA
        ):
            raise ReviewValidationError(
                "At least one evidence reference is required for every 5T criterion."
            )
        if not REVIEW_CHECKLIST_KEYS.issubset(review.checklist_answers) or not all(
            review.checklist_answers[key] for key in REVIEW_CHECKLIST_KEYS
        ):
            raise ReviewValidationError(
                "All review completion checklist items must be confirmed."
            )
        findings = cls._findings_from_review(review)
        high_risk = {
            ReviewFindingSeverity.HIGH,
            ReviewFindingSeverity.CRITICAL,
        }
        if review.recommendation is ReviewRecommendation.APPROVE:
            if sum(scores) < 75:
                raise ReviewValidationError(
                    "Approval recommendation requires a total score of at least 75."
                )
            if any(score < 12 for score in scores):
                raise ReviewValidationError(
                    "Approval recommendation requires every 5T score to be at least 12."
                )
            if any(finding.severity in high_risk for finding in findings):
                raise ReviewValidationError(
                    "High-risk findings must be resolved outside an approval "
                    "recommendation."
                )
        if review.recommendation in {
            ReviewRecommendation.SUPPLEMENT,
            ReviewRecommendation.REJECT,
        } and (
            review.applicant_feedback is None or len(review.applicant_feedback) < 50
        ):
            raise ReviewValidationError(
                "A meaningful applicant-facing explanation is required."
            )
        if review.recommendation is ReviewRecommendation.SUPPLEMENT and not any(
            finding.action is ReviewFindingAction.SUPPLEMENT for finding in findings
        ):
            raise ReviewValidationError(
                "A supplement recommendation requires a supplement finding."
            )
        if review.recommendation is ReviewRecommendation.REJECT and (
            sum(scores) >= 50
            and not any(
                finding.severity is ReviewFindingSeverity.CRITICAL
                for finding in findings
            )
        ):
            raise ReviewValidationError(
                "A rejection requires a score below 50 or a critical finding."
            )
        return scores

    @staticmethod
    def _criterion_evidence_from_review(
        review: Review,
    ) -> dict[str, tuple[UUID, ...]]:
        result: dict[str, tuple[UUID, ...]] = {}
        for criterion, raw_values in review.criterion_evidence.items():
            if not isinstance(raw_values, list):
                raise ReviewValidationError("Stored criterion evidence is invalid.")
            try:
                result[criterion] = tuple(UUID(str(item)) for item in raw_values)
            except ValueError as exc:
                raise ReviewValidationError(
                    "Stored criterion evidence is invalid."
                ) from exc
        return result

    @staticmethod
    def _findings_from_review(review: Review) -> tuple[ReviewFinding, ...]:
        findings: list[ReviewFinding] = []
        for raw in review.findings:
            if not isinstance(raw, dict):
                raise ReviewValidationError("Stored review finding is invalid.")
            raw_media_ids = raw.get("evidenceMediaIds")
            if not isinstance(raw_media_ids, list):
                raise ReviewValidationError("Stored review finding is invalid.")
            try:
                finding = ReviewFinding(
                    id=UUID(str(raw["id"])),
                    severity=ReviewFindingSeverity(str(raw["severity"])),
                    criterion=str(raw["criterion"]),
                    evidence_media_ids=tuple(
                        UUID(str(media_id)) for media_id in raw_media_ids
                    ),
                    title=str(raw["title"]),
                    description=str(raw["description"]),
                    action=ReviewFindingAction(str(raw["action"])),
                )
            except (KeyError, TypeError, ValueError) as exc:
                raise ReviewValidationError(
                    "Stored review finding is invalid."
                ) from exc
            findings.append(ReviewService._validated_finding(finding))
        return tuple(findings)

    @staticmethod
    def _review_scores(review: Review) -> tuple[int, ...]:
        values = (
            review.truth_score,
            review.transparency_score,
            review.ownership_score,
            review.professionalism_score,
            review.respect_score,
        )
        return tuple(score for score in values if score is not None)

    @staticmethod
    def _review_view(review: Review) -> ReviewView:
        view = ReviewView(
            id=review.id,
            assignment_id=review.assignment_id,
            truth_score=review.truth_score,
            transparency_score=review.transparency_score,
            ownership_score=review.ownership_score,
            professionalism_score=review.professionalism_score,
            respect_score=review.respect_score,
            total_score=review.total_score,
            rubric_version=review.rubric_version,
            specialist_score=review.specialist_score,
            recommendation=review.recommendation,
            criterion_comments=dict(review.criterion_comments),
            criterion_evidence=ReviewService._criterion_evidence_from_review(review),
            findings=ReviewService._findings_from_review(review),
            checklist_answers=dict(review.checklist_answers),
            applicant_feedback=review.applicant_feedback,
            private_note=review.private_note,
            gate_answers=review.gate_answers,
            specialist_answers=review.specialist_answers,
            criterion_verdicts=review.criterion_verdicts,
            evidence_assessments=review.evidence_assessments,
            submitted_at=review.submitted_at,
        )

        token = hashlib.sha256(
            json.dumps(asdict(view), sort_keys=True, default=str).encode()
        ).hexdigest()
        return replace(view, draft_token=token)

    @staticmethod
    def _reviewer_ids(values: tuple[UUID, ...]) -> tuple[UUID, ...]:
        if not values or len(values) > 50 or len(set(values)) != len(values):
            raise ReviewValidationError(
                "Reviewer list must contain between 1 and 50 unique users."
            )
        return values

    def _due_at(self, value: datetime | None) -> datetime | None:
        if value is None:
            return None
        normalized = (
            value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)
        )
        if normalized <= self._clock():
            raise ReviewValidationError("Assignment due date must be in the future.")
        return normalized

    @staticmethod
    def _require_admin(principal: AuthPrincipal) -> None:
        AuthorizationPolicy.require_capability(
            principal,
            PolicyRequirement(permission="review.assign", compatible_roles=ADMIN_ROLES),
            ReviewForbiddenError,
        )

    @staticmethod
    def _require_reviewer(principal: AuthPrincipal) -> None:
        AuthorizationPolicy.require_capability(
            principal,
            PolicyRequirement(
                permission="review.submit",
                compatible_roles=REVIEWER_ROLES,
                allow_super_admin=False,
            ),
            ReviewForbiddenError,
        )

    @staticmethod
    def _assignment_view(assignment: ReviewAssignment) -> ReviewAssignmentView:
        return ReviewAssignmentView(
            id=assignment.id,
            dossier_id=assignment.dossier_id,
            dossier_version_id=assignment.dossier_version_id,
            reviewer_user_id=assignment.reviewer_user_id,
            assigned_by=assignment.assigned_by,
            due_at=assignment.due_at,
            status=assignment.status,
            conflict_declared_at=assignment.conflict_declared_at,
            conflict_reason=assignment.conflict_reason,
        )

    @staticmethod
    def _assistance_request_view(
        request: ReviewAssistanceRequest,
    ) -> ReviewAssistanceRequestView:
        return ReviewAssistanceRequestView(
            id=request.id,
            assignment_id=request.assignment_id,
            requested_by_user_id=request.requested_by_user_id,
            requested_reviewer_count=request.requested_reviewer_count,
            reason=request.reason,
            status=request.status,
            created_at=request.created_at,
            reviewed_by_user_id=request.reviewed_by_user_id,
            decision_reason=request.decision_reason,
            reviewed_at=request.reviewed_at,
        )

    @staticmethod
    def _assistance_reason(value: str) -> str:
        normalized = value.strip()
        if not 20 <= len(normalized) <= 2_000:
            raise ReviewValidationError(
                "Assistance request reason must contain 20 to 2000 characters."
            )
        return normalized

    @staticmethod
    def _requested_reviewer_count(value: int) -> int:
        if isinstance(value, bool) or not 1 <= value <= 10:
            raise ReviewValidationError(
                "Requested reviewer count must be between 1 and 10."
            )
        return value

    def _audit_assignment(
        self,
        user_id: UUID,
        dossier_id: UUID,
        *,
        assignment_count: int,
    ) -> None:
        self._audit_service.record(
            actor_user_id=user_id,
            action="review.assignments.created",
            resource_type="dossier",
            resource_id=str(dossier_id),
            after={"assignment_count": assignment_count},
        )

    def _audit_assistance(
        self,
        action: str,
        user_id: UUID,
        request_id: UUID,
        *,
        after: dict[str, object] | None = None,
    ) -> None:
        self._audit_service.record(
            actor_user_id=user_id,
            action=action,
            resource_type="review_assistance_request",
            resource_id=str(request_id),
            after=after,
        )

    def _audit_review(
        self,
        action: str,
        user_id: UUID,
        assignment_id: UUID,
    ) -> None:
        self._audit_service.record(
            actor_user_id=user_id,
            action=action,
            resource_type="review_assignment",
            resource_id=str(assignment_id),
        )

    async def close(self) -> None:
        await self._session.close()
