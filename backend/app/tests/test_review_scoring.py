import asyncio
from datetime import UTC, datetime
from uuid import UUID, uuid4

import pytest
from sqlalchemy import select
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.db.base import Base
from app.db.outbox import OutboxEvent
from app.modules.audit.models import AuditLog
from app.modules.auth.models import User, UserStatus
from app.modules.auth.security import OutboxPayloadCipher
from app.modules.auth.session_service import AuthPrincipal
from app.modules.dossiers.models import (
    Category,
    Dossier,
    DossierStatus,
    DossierVersion,
)
from app.modules.reviews.errors import (
    ReviewConflictError,
    ReviewForbiddenError,
    ReviewNotFoundError,
    ReviewValidationError,
)
from app.modules.reviews.models import (
    Review,
    ReviewAssignment,
    ReviewAssignmentStatus,
    ReviewFindingAction,
    ReviewFindingSeverity,
    ReviewRecommendation,
)
from app.modules.reviews.service import ReviewService
from app.modules.reviews.types import ReviewDraft, ReviewFinding

NOW = datetime(2026, 7, 31, 8, 0, tzinfo=UTC)
OUTBOX_KEY = b"review-outbox-encryption-key!!!!"
COMMENTS = {
    "truth": "Tài sản và chứng cứ tồn tại.",
    "transparency": "Nguồn dữ liệu truy xuất rõ ràng.",
    "ownership": "Chủ thể có căn cứ phù hợp.",
    "professionalism": "Hồ sơ được trình bày chuyên nghiệp.",
    "respect": "Không phát hiện vi phạm bên thứ ba.",
}
CHECKLIST = {
    "evidence_reviewed": True,
    "criteria_assessed": True,
    "findings_recorded": True,
    "attestation": True,
}


def test_specialist_rubric_score_and_mandatory_gate_are_server_enforced() -> None:
    rubric = {
        "version": "2026.1",
        "gates": [{"key": "rights", "required": True}],
        "criteria": [
            {"key": "originality", "weight": 60},
            {"key": "cultural_value", "weight": 40},
        ],
        "thresholds": {"approveMin": 75, "rejectBelow": 50},
    }
    review = Review(id=uuid4(), assignment_id=uuid4())
    review.recommendation = ReviewRecommendation.APPROVE
    review.gate_answers = {
        "rights": {"outcome": "FAIL", "rationale": "Không đủ căn cứ xác lập quyền."}
    }
    review.specialist_answers = {
        "originality": {
            "score": 4,
            "rationale": "Có đối chứng nguồn gốc rõ ràng.",
            "evidence_media_ids": [str(uuid4())],
        },
        "cultural_value": {
            "score": 4,
            "rationale": "Giá trị văn hóa được chứng minh.",
            "evidence_media_ids": [str(uuid4())],
        },
    }

    assert ReviewService._specialist_score(review, rubric, require_complete=True) == 80
    review.specialist_score = 80
    with pytest.raises(ReviewValidationError, match="required rubric gate"):
        ReviewService._validate_specialist_decision(review, rubric)

    review.gate_answers["rights"]["outcome"] = "PASS"
    ReviewService._validate_specialist_decision(review, rubric)


def test_verdict_rubric_enforces_complete_evidence_based_conclusions() -> None:
    evidence_id = uuid4()
    rubric = {
        "version": "2026.2",
        "assessmentMethod": "VERDICT",
        "gates": [],
        "criteria": [
            {"key": "identity"},
            {"key": "evidence"},
        ],
    }
    review = Review(id=uuid4(), assignment_id=uuid4())
    review.recommendation = ReviewRecommendation.APPROVE
    review.criterion_verdicts = {
        "identity": {
            "outcome": "MEETS",
            "rationale": "Thông tin chủ thể khớp với tài liệu đã nộp.",
            "evidence_media_ids": [str(evidence_id)],
        },
        "evidence": {
            "outcome": "NEEDS_CLARIFICATION",
            "rationale": "Tài liệu cần bổ sung thông tin về thời điểm phát hành.",
            "evidence_media_ids": [str(evidence_id)],
        },
    }

    with pytest.raises(ReviewValidationError, match="SUPPLEMENT"):
        ReviewService._validate_verdict_decision(review, rubric)

    review.recommendation = ReviewRecommendation.SUPPLEMENT
    review.applicant_feedback = (
        "Vui lòng bổ sung thông tin về thời điểm phát hành của tài liệu."
    )
    ReviewService._validate_verdict_decision(review, rubric)

    del review.criterion_verdicts["identity"]
    with pytest.raises(ReviewValidationError, match="Every rubric criterion"):
        ReviewService._validate_verdict_decision(review, rubric)


def test_incomplete_rubric_answers_are_draftable_but_not_submittable() -> None:
    draft = ReviewDraft(
        gate_answers={
            "rights": {
                "outcome": "PASS",
                "rationale": "Dang kiem tra",
                "evidence_media_ids": (),
            }
        },
        specialist_answers={
            "originality": {
                "score": 3,
                "rationale": "Dang doi chieu",
                "evidence_media_ids": (),
            }
        },
    )

    validated = ReviewService._validated_draft(draft)

    assert validated.gate_answers["rights"]["rationale"] == "Dang kiem tra"
    review = Review(id=uuid4(), assignment_id=uuid4())
    review.recommendation = ReviewRecommendation.REJECT
    review.gate_answers = {
        key: dict(value) for key, value in validated.gate_answers.items()
    }
    review.specialist_answers = {
        key: dict(value) for key, value in validated.specialist_answers.items()
    }
    rubric = {
        "version": "2026.1",
        "gates": [{"key": "rights", "required": True}],
        "criteria": [{"key": "originality", "weight": 100}],
        "thresholds": {"approveMin": 75, "rejectBelow": 50},
    }

    with pytest.raises(ReviewValidationError, match="clear rationale"):
        ReviewService._validate_specialist_decision(review, rubric)


def test_snapshot_v2_requires_an_assessment_for_every_frozen_file() -> None:
    media_id = uuid4()
    review = Review(id=uuid4(), assignment_id=uuid4())
    snapshot = {
        "schemaVersion": 2,
        "evidences": [{"mediaAssetId": str(media_id)}],
    }

    with pytest.raises(ReviewValidationError, match="Every file"):
        ReviewService._validate_complete_evidence_assessments(review, snapshot)

    review.evidence_assessments = {str(media_id): {"status": "VALID", "note": ""}}
    ReviewService._validate_complete_evidence_assessments(review, snapshot)

    # Historic snapshots remain submittable without retroactively inventing data.
    ReviewService._validate_complete_evidence_assessments(
        Review(id=uuid4(), assignment_id=uuid4()),
        {"schemaVersion": 1, "evidences": [{"mediaAssetId": str(media_id)}]},
    )


def test_verdict_review_submits_without_numeric_scores() -> None:
    async def exercise() -> None:
        service, session_factory, engine, users, assignment, _ = await _setup()
        reviewer = _principal(users["reviewer"])
        await service.declare_conflict(
            reviewer,
            assignment.id,
            has_conflict=False,
            reason=None,
        )
        async with session_factory() as session:
            version = await session.get(DossierVersion, assignment.dossier_version_id)
            assert version is not None
            snapshot = dict(version.snapshot_json)
            raw_dossier_snapshot = snapshot["dossier"]
            assert isinstance(raw_dossier_snapshot, dict)
            dossier_snapshot = dict(raw_dossier_snapshot)
            dossier_snapshot["dossierType"] = {
                "reviewRubric": {
                    "version": "2026.2",
                    "title": "Kết luận hồ sơ",
                    "assessmentMethod": "VERDICT",
                    "gates": [],
                    "criteria": [
                        {
                            "key": "identity",
                            "label": "Thông tin chủ thể",
                            "description": "Đối chiếu thông tin chủ thể.",
                        }
                    ],
                }
            }
            snapshot["dossier"] = dossier_snapshot
            version.snapshot_json = snapshot
            await session.commit()
        detail = await service.get_assignment(reviewer, assignment.id)
        assert detail.snapshot_json is not None
        raw_evidences = detail.snapshot_json["evidences"]
        assert isinstance(raw_evidences, list)
        assert isinstance(raw_evidences[0], dict)
        evidence_id = UUID(str(raw_evidences[0]["mediaAssetId"]))

        saved = await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                recommendation=ReviewRecommendation.APPROVE,
                criterion_verdicts={
                    "identity": {
                        "outcome": "MEETS",
                        "rationale": "Thông tin chủ thể phù hợp với tài liệu đã nộp.",
                        "evidence_media_ids": (evidence_id,),
                    }
                },
            ),
        )
        assert saved.total_score is None
        assert saved.criterion_verdicts["identity"]["outcome"] == "MEETS"
        assert saved.readiness is not None and saved.readiness.ready_to_submit
        with pytest.raises(ReviewConflictError, match="another session"):
            await service.submit_review(
                reviewer, assignment.id, expected_draft_token="stale"
            )

        async with session_factory() as session:
            dossier = await session.get(Dossier, assignment.dossier_id)
            assert dossier is not None
            dossier.current_version_no = 2
            await session.commit()

        with pytest.raises(ReviewConflictError, match="earlier dossier version"):
            await service.submit_review(
                reviewer, assignment.id, expected_draft_token=saved.draft_token
            )

        async with session_factory() as session:
            dossier = await session.get(Dossier, assignment.dossier_id)
            assert dossier is not None
            dossier.current_version_no = 1
            await session.commit()

        submitted = await service.submit_review(reviewer, assignment.id)
        assert submitted.submitted_at == NOW
        assert submitted.total_score is None
        assert submitted.specialist_score is None

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


async def _setup() -> tuple[
    ReviewService,
    async_sessionmaker[AsyncSession],
    AsyncEngine,
    dict[str, User],
    ReviewAssignment,
    ReviewAssignment,
]:
    engine = create_async_engine("sqlite+aiosqlite://")
    session_factory = async_sessionmaker(engine, expire_on_commit=False)
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.create_all)

    users = {
        name: User(
            id=uuid4(),
            email=f"{name}@cnsgroup.vn",
            password_hash="not-used",
            status=UserStatus.ACTIVE,
        )
        for name in ("owner", "reviewer", "other")
    }
    category = Category(id=uuid4(), code="ASSET", name="Tài sản")
    dossier = Dossier(
        id=uuid4(),
        code="CNS-2026-SCORE0000001",
        owner_user_id=users["owner"].id,
        category_id=category.id,
        title="Hồ sơ chấm điểm 5T",
        current_version_no=1,
        submitted_at=NOW,
    )
    dossier._set_status_from_workflow(DossierStatus.UNDER_REVIEW)
    version = DossierVersion(
        id=uuid4(),
        dossier_id=dossier.id,
        version_no=1,
        snapshot_json={
            "schemaVersion": 1,
            "dossier": {
                "id": str(dossier.id),
                "code": dossier.code,
                "title": dossier.title,
            },
            "evidences": [
                {
                    "id": str(uuid4()),
                    "mediaAssetId": str(uuid4()),
                    "title": "Bản gốc",
                    "media": {
                        "mimeType": "application/pdf",
                        "bytes": 1024,
                        "sha256": "a" * 64,
                    },
                }
            ],
        },
        canonical_hash="b" * 64,
        submitted_by=users["owner"].id,
        submitted_at=NOW,
    )
    assignment = ReviewAssignment(
        id=uuid4(),
        dossier_id=dossier.id,
        dossier_version_id=version.id,
        reviewer_user_id=users["reviewer"].id,
        assigned_by=users["owner"].id,
        status=ReviewAssignmentStatus.ASSIGNED,
    )
    conflicted_assignment = ReviewAssignment(
        id=uuid4(),
        dossier_id=dossier.id,
        dossier_version_id=version.id,
        reviewer_user_id=users["other"].id,
        assigned_by=users["owner"].id,
        status=ReviewAssignmentStatus.ASSIGNED,
    )
    async with session_factory() as session:
        session.add_all(
            [
                *users.values(),
                category,
                dossier,
                version,
                assignment,
                conflicted_assignment,
            ]
        )
        await session.commit()

    service = ReviewService(
        session=session_factory(),
        payload_cipher=OutboxPayloadCipher(
            key=OUTBOX_KEY,
            key_id="test-review-key",
        ),
        clock=lambda: NOW,
    )
    return service, session_factory, engine, users, assignment, conflicted_assignment


def _principal(user: User, role: str = "MODERATOR") -> AuthPrincipal:
    return AuthPrincipal(
        user_id=user.id,
        session_id=uuid4(),
        email=user.email,
        roles=(role,),
    )


@pytest.mark.parametrize("cancelled", [False, True], ids=["active", "cancelled"])
def test_reviewer_conflict_gate_draft_and_immutable_submit(cancelled: bool) -> None:
    async def exercise() -> None:
        service, session_factory, engine, users, assignment, _ = await _setup()
        reviewer = _principal(users["reviewer"])

        page = await service.list_assignments(
            reviewer,
            status=None,
            page=1,
            page_size=20,
        )
        redacted = await service.get_assignment(reviewer, assignment.id)
        assert page.total == 1
        assert page.items[0].dossier_title == "Hồ sơ chấm điểm 5T"
        assert redacted.workflow_progress is None
        assert redacted.snapshot_json is None
        assert redacted.review is None

        acknowledged = await service.declare_conflict(
            reviewer,
            assignment.id,
            has_conflict=False,
            reason=None,
        )
        detail = await service.get_assignment(reviewer, assignment.id)
        assert acknowledged.status is ReviewAssignmentStatus.IN_PROGRESS
        assert detail.snapshot_json is not None
        evidences = detail.snapshot_json.get("evidences")
        assert isinstance(evidences, list)
        assert evidences
        evidence = evidences[0]
        assert isinstance(evidence, dict)
        evidence_media_id_value = evidence.get("mediaAssetId")
        assert isinstance(evidence_media_id_value, str)
        evidence_media_id = UUID(evidence_media_id_value)
        criterion_evidence = {criterion: (evidence_media_id,) for criterion in COMMENTS}

        incomplete = await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                truth_score=20,
                criterion_comments={"truth": COMMENTS["truth"]},
            ),
        )
        assert incomplete.truth_score == 20
        assert incomplete.total_score is None

        with pytest.raises(ReviewValidationError):
            await service.save_draft(
                reviewer,
                assignment.id,
                ReviewDraft(truth_score=21),
            )

        completed = await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                truth_score=18,
                transparency_score=17,
                ownership_score=16,
                professionalism_score=15,
                respect_score=14,
                criterion_comments=COMMENTS,
                criterion_evidence=criterion_evidence,
                checklist_answers=CHECKLIST,
                evidence_assessments={
                    str(evidence_media_id): {
                        "status": "VALID",
                        "note": "Tệp phù hợp với nội dung hồ sơ đã khóa.",
                    }
                },
                recommendation=ReviewRecommendation.APPROVE,
                private_note="Đủ căn cứ chuyển hội đồng.",
            ),
        )
        assert completed.total_score == 80
        assert completed.evidence_assessments[str(evidence_media_id)]["status"] == (
            "VALID"
        )

        # A completed draft is not authority to submit on another user's behalf.
        with pytest.raises(ReviewNotFoundError):
            await service.submit_review(_principal(users["other"]), assignment.id)
        with pytest.raises(ReviewForbiddenError):
            await service.submit_review(
                _principal(users["reviewer"], "USER"), assignment.id
            )

        if cancelled:
            async with session_factory.begin() as session:
                current = await session.get(ReviewAssignment, assignment.id)
                assert current is not None
                current.status = ReviewAssignmentStatus.CANCELLED
            with pytest.raises(ReviewConflictError):
                await service.submit_review(reviewer, assignment.id)
            async with session_factory() as session:
                persisted = await session.scalar(
                    select(Review).where(Review.assignment_id == assignment.id)
                )
                assert persisted is not None and persisted.submitted_at is None
                assert (
                    await session.scalar(
                        select(OutboxEvent).where(
                            OutboxEvent.aggregate_id == assignment.id,
                            OutboxEvent.event_type == "review.completed",
                        )
                    )
                    is None
                )
            await service.close()
            await engine.dispose()
            return

        submitted = await service.submit_review(reviewer, assignment.id)
        assert submitted.submitted_at == NOW
        assert submitted.total_score == 80
        final_detail = await service.get_assignment(reviewer, assignment.id)
        assert final_detail.assignment.status is ReviewAssignmentStatus.SUBMITTED

        with pytest.raises(ReviewConflictError):
            await service.save_draft(
                reviewer,
                assignment.id,
                ReviewDraft(truth_score=10),
            )
        with pytest.raises(ReviewConflictError):
            await service.submit_review(reviewer, assignment.id)

        async with session_factory() as session:
            audit_rows = tuple(
                (
                    await session.scalars(
                        select(AuditLog).order_by(AuditLog.created_at, AuditLog.action)
                    )
                ).all()
            )
            assert [row.action for row in audit_rows] == [
                "review.conflict_declared",
                "review.draft_saved",
                "review.draft_saved",
                "review.submitted",
            ]
            assert all(row.actor_user_id == users["reviewer"].id for row in audit_rows)
            assert all(row.resource_type == "review_assignment" for row in audit_rows)
            assert all(row.resource_id == str(assignment.id) for row in audit_rows)
            completed_event = await session.scalar(
                select(OutboxEvent).where(
                    OutboxEvent.event_type == "review.completed",
                    OutboxEvent.aggregate_id == assignment.id,
                )
            )
            assert completed_event is not None

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_review_findings_are_bound_to_locked_evidence_and_submission_policy() -> None:
    async def exercise() -> None:
        service, _, engine, users, assignment, _ = await _setup()
        reviewer = _principal(users["reviewer"])
        await service.declare_conflict(
            reviewer,
            assignment.id,
            has_conflict=False,
            reason=None,
        )
        detail = await service.get_assignment(reviewer, assignment.id)
        assert detail.snapshot_json is not None
        evidences = detail.snapshot_json.get("evidences")
        assert isinstance(evidences, list)
        assert evidences
        evidence = evidences[0]
        assert isinstance(evidence, dict)
        evidence_media_id_value = evidence.get("mediaAssetId")
        assert isinstance(evidence_media_id_value, str)
        evidence_media_id = UUID(evidence_media_id_value)
        criterion_evidence = {criterion: (evidence_media_id,) for criterion in COMMENTS}

        await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                truth_score=7,
                transparency_score=17,
                ownership_score=17,
                professionalism_score=17,
                respect_score=17,
                criterion_comments=COMMENTS,
                criterion_evidence=criterion_evidence,
                checklist_answers=CHECKLIST,
                recommendation=ReviewRecommendation.APPROVE,
            ),
        )
        with pytest.raises(ReviewValidationError, match="at least 12"):
            await service.submit_review(reviewer, assignment.id)

        await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                truth_score=14,
                transparency_score=14,
                ownership_score=14,
                professionalism_score=14,
                respect_score=14,
                criterion_comments=COMMENTS,
                criterion_evidence=criterion_evidence,
                checklist_answers=CHECKLIST,
                recommendation=ReviewRecommendation.APPROVE,
            ),
        )
        with pytest.raises(ReviewValidationError, match="at least 75"):
            await service.submit_review(reviewer, assignment.id)

        await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                truth_score=15,
                transparency_score=15,
                ownership_score=15,
                professionalism_score=15,
                respect_score=15,
                criterion_comments={**COMMENTS, "truth": "Quá ngắn"},
                criterion_evidence=criterion_evidence,
                checklist_answers=CHECKLIST,
                recommendation=ReviewRecommendation.APPROVE,
            ),
        )
        with pytest.raises(ReviewValidationError, match="at least 20 characters"):
            await service.submit_review(reviewer, assignment.id)

        high_risk = ReviewFinding(
            id=uuid4(),
            severity=ReviewFindingSeverity.HIGH,
            criterion="truth",
            evidence_media_ids=(evidence_media_id,),
            title="Nguồn gốc cần được xác minh thêm",
            description=(
                "Bằng chứng được cung cấp chưa đủ để xác minh độc lập nguồn "
                "gốc của tài sản."
            ),
            action=ReviewFindingAction.ESCALATE,
        )
        await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                truth_score=18,
                transparency_score=17,
                ownership_score=16,
                professionalism_score=15,
                respect_score=14,
                criterion_comments=COMMENTS,
                criterion_evidence=criterion_evidence,
                checklist_answers=CHECKLIST,
                findings=(high_risk,),
                recommendation=ReviewRecommendation.APPROVE,
            ),
        )
        with pytest.raises(ReviewValidationError, match="High-risk findings"):
            await service.submit_review(reviewer, assignment.id)

        with pytest.raises(ReviewValidationError, match="locked dossier version"):
            await service.save_draft(
                reviewer,
                assignment.id,
                ReviewDraft(
                    truth_score=18,
                    criterion_comments={"truth": COMMENTS["truth"]},
                    criterion_evidence={"truth": (uuid4(),)},
                ),
            )

        supplement = ReviewFinding(
            id=uuid4(),
            severity=ReviewFindingSeverity.MEDIUM,
            criterion="transparency",
            evidence_media_ids=(evidence_media_id,),
            title="Cần bổ sung tài liệu nguồn",
            description=(
                "Cần bổ sung tài liệu thể hiện rõ nguồn và thời điểm hình "
                "thành của tài sản."
            ),
            action=ReviewFindingAction.SUPPLEMENT,
        )
        submitted = await service.save_draft(
            reviewer,
            assignment.id,
            ReviewDraft(
                truth_score=18,
                transparency_score=17,
                ownership_score=16,
                professionalism_score=15,
                respect_score=14,
                criterion_comments=COMMENTS,
                criterion_evidence=criterion_evidence,
                checklist_answers=CHECKLIST,
                findings=(supplement,),
                applicant_feedback=(
                    "Vui lòng bổ sung tài liệu nguồn gốc và mốc thời gian hình thành "
                    "để Hội đồng có đủ căn cứ xem xét hồ sơ."
                ),
                recommendation=ReviewRecommendation.SUPPLEMENT,
            ),
        )
        assert submitted.findings == (supplement,)
        assert submitted.criterion_evidence == criterion_evidence
        assert submitted.checklist_answers == CHECKLIST
        assert await service.submit_review(reviewer, assignment.id)

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_reviewer_access_and_conflict_rules_are_enforced() -> None:
    async def exercise() -> None:
        service, _, engine, users, assignment, conflicted_assignment = await _setup()

        with pytest.raises(ReviewNotFoundError):
            await service.get_assignment(
                _principal(users["other"]),
                assignment.id,
            )
        with pytest.raises(ReviewValidationError):
            await service.declare_conflict(
                _principal(users["other"]),
                conflicted_assignment.id,
                has_conflict=True,
                reason=" ",
            )

        conflicted = await service.declare_conflict(
            _principal(users["other"]),
            conflicted_assignment.id,
            has_conflict=True,
            reason="Có quan hệ tư vấn với chủ hồ sơ.",
        )
        assert conflicted.status is ReviewAssignmentStatus.CONFLICTED
        detail = await service.get_assignment(
            _principal(users["other"]),
            conflicted_assignment.id,
        )
        assert detail.snapshot_json is None

        with pytest.raises(ReviewConflictError):
            await service.save_draft(
                _principal(users["other"]),
                conflicted_assignment.id,
                ReviewDraft(truth_score=10),
            )

        await service.close()
        await engine.dispose()

    asyncio.run(exercise())


def test_stale_draft_token_cannot_overwrite_another_session() -> None:
    async def exercise() -> None:
        service, _, engine, users, assignment, _ = await _setup()
        reviewer = _principal(users["reviewer"])
        try:
            await service.declare_conflict(
                reviewer, assignment.id, has_conflict=False, reason=None
            )
            first = await service.save_draft(
                reviewer,
                assignment.id,
                ReviewDraft(private_note="First session"),
                expected_draft_token="new",
            )
            assert len(first.draft_token) == 64
            with pytest.raises(ReviewConflictError, match="another session"):
                await service.save_draft(
                    reviewer,
                    assignment.id,
                    ReviewDraft(private_note="Stale first save"),
                    expected_draft_token="new",
                )
            second = await service.save_draft(
                reviewer,
                assignment.id,
                ReviewDraft(private_note="Updated session"),
                expected_draft_token=first.draft_token,
            )
            assert second.draft_token != first.draft_token
            with pytest.raises(ReviewConflictError, match="another session"):
                await service.save_draft(
                    reviewer,
                    assignment.id,
                    ReviewDraft(private_note="Stale later save"),
                    expected_draft_token=first.draft_token,
                )
            detail = await service.get_assignment(reviewer, assignment.id)
            assert detail.review is not None
            assert detail.review.private_note == "Updated session"
            assert detail.review.draft_token == second.draft_token
        finally:
            await service.close()
            await engine.dispose()

    asyncio.run(exercise())


def test_verdict_readiness_locates_all_unfinished_entities() -> None:
    media_id = str(uuid4())
    rubric = {
        "assessmentMethod": "VERDICT",
        "criteria": [{"key": "scope", "label": "Scope"}],
        "gates": [{"key": "rights", "label": "Rights"}],
    }
    snapshot = {
        "schemaVersion": 2,
        "evidences": [{"mediaAssetId": media_id, "title": "Report.pdf"}],
        "dossier": {"dossierType": {"reviewRubric": rubric}},
    }

    readiness = ReviewService._verdict_readiness(None, snapshot)

    assert readiness is not None
    assert not readiness.ready_to_submit
    assert {
        (issue.section, issue.entity_id, issue.field) for issue in readiness.issues
    } == {
        ("documents", media_id, "status"),
        ("conditions", "rights", "outcome"),
        ("criteria", "scope", "outcome"),
    }


def test_verdict_readiness_reports_only_admission_after_three_completed_criteria() -> (
    None
):
    media_id = str(uuid4())
    rubric = {
        "assessmentMethod": "VERDICT",
        "criteria": [{"key": key} for key in ("scope", "identity", "date")],
        "gates": [{"key": "rights", "label": "Quyền nộp hồ sơ"}],
    }
    snapshot = {
        "schemaVersion": 2,
        "evidences": [{"mediaAssetId": media_id}],
        "dossier": {"dossierType": {"reviewRubric": rubric}},
    }
    review = Review(
        evidence_assessments={media_id: {"status": "VALID"}},
        criterion_verdicts={
            key: {
                "outcome": "MEETS",
                "rationale": "Compare the source record with the submitted materials.",
                "evidence_media_ids": [media_id],
            }
            for key in ("scope", "identity", "date")
        },
    )

    readiness = ReviewService._verdict_readiness(review, snapshot)

    assert readiness is not None
    assert not readiness.ready_to_submit
    assert [
        (issue.code, issue.entity_id, issue.label) for issue in readiness.issues
    ] == [("ADMISSION_OUTCOME_MISSING", "rights", "Quyền nộp hồ sơ")]

    review.gate_answers = {
        "rights": {
            "outcome": "PASS",
            "rationale": "The source record confirms the applicant may submit.",
        }
    }
    review.recommendation = ReviewRecommendation.APPROVE
    ready = ReviewService._verdict_readiness(review, snapshot)
    assert ready is not None and ready.ready_to_submit
    assert ready.issues == ()


def test_verdict_readiness_reports_each_missing_verification_field() -> None:
    media_id = str(uuid4())
    review = Review(
        evidence_assessments={
            media_id: {
                "status": "VALID",
                "verification": {
                    "outcome": "VERIFIED",
                    "method": "Compared original",
                    "scope": "Identity",
                    "limitations": "Issuer scope",
                },
            }
        }
    )
    issues = ReviewService._evidence_completion_issues(
        review,
        {
            "schemaVersion": 2,
            "evidences": [{"mediaAssetId": media_id, "title": "Report.pdf"}],
        },
    )

    assert [(issue.field, issue.entity_id, issue.label) for issue in issues] == [
        ("source", media_id, "Report.pdf")
    ]


def test_unfinished_verdict_rationale_can_be_saved_without_an_outcome() -> None:
    draft = ReviewDraft(
        criterion_verdicts={
            "scope": {"outcome": None, "rationale": "Waiting for the source record."}
        }
    )

    validated = ReviewService._validated_draft(draft)

    assert validated.criterion_verdicts["scope"]["outcome"] is None
    assert (
        validated.criterion_verdicts["scope"]["rationale"]
        == "Waiting for the source record."
    )
