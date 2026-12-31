import asyncio
import hashlib
from dataclasses import replace
from datetime import UTC, datetime, timedelta
from typing import cast
from unittest.mock import AsyncMock, Mock
from uuid import UUID

import pytest
from sqlalchemy import Table, select
from sqlalchemy.ext.asyncio import async_sessionmaker, create_async_engine

from app.modules.audit.models import AuditLog
from app.modules.audit.service import AuditService
from app.modules.blockchain.models import CertificateStatus
from app.modules.blockchain.proof_registry_gateway import THVProofRecord
from app.modules.blockchain.transport import BlockchainGatewayError
from app.modules.certificates.metadata import CertificateMetadataBuilder
from app.modules.dossiers.canonical import snapshot_sha256
from app.modules.public.verification import (
    PublicEvidenceProof,
    PublicVerificationService,
    VerificationContext,
    VerificationEvaluator,
    VerificationStatus,
    public_evidence_proofs,
)


def _audit_dependencies() -> tuple[Mock, AsyncMock]:
    return Mock(spec=AuditService), AsyncMock()


DOSSIER_ID = UUID("8eaec2d2-c99a-42c9-8f1e-71462ba01ea0")


def _record(*, proof_hash: bytes, version: int = 1) -> THVProofRecord:
    now = datetime.now(UTC)
    return THVProofRecord(
        asset_id=bytes.fromhex("aa" * 32),
        proof_hash=proof_hash,
        version=version,
        recorded_at=int(now.timestamp()),
        signer="0x" + "34" * 20,
        exists=True,
    )


def test_verification_is_valid_only_when_chain_and_database_match() -> None:
    status = VerificationEvaluator.evaluate(
        local_status=CertificateStatus.ACTIVE,
        local_dossier_hash="11" * 32,
        proof_version=1,
        expires_at=datetime.now(UTC) + timedelta(days=1),
        chain_record=_record(proof_hash=bytes.fromhex("11" * 32)),
        now=datetime.now(UTC),
    )

    assert status is VerificationStatus.VALID


def test_verification_detects_mismatch_before_reporting_valid() -> None:
    status = VerificationEvaluator.evaluate(
        local_status=CertificateStatus.ACTIVE,
        local_dossier_hash="11" * 32,
        proof_version=1,
        expires_at=None,
        chain_record=_record(proof_hash=bytes.fromhex("33" * 32)),
        now=datetime.now(UTC),
    )

    assert status is VerificationStatus.MISMATCH


def test_verification_prioritizes_revocation_and_expiry() -> None:
    now = datetime.now(UTC)
    revoked = VerificationEvaluator.evaluate(
        local_status=CertificateStatus.REVOKED,
        local_dossier_hash="11" * 32,
        proof_version=1,
        expires_at=now + timedelta(days=1),
        chain_record=_record(proof_hash=bytes.fromhex("11" * 32)),
        now=now,
    )
    expired = VerificationEvaluator.evaluate(
        local_status=CertificateStatus.ACTIVE,
        local_dossier_hash="11" * 32,
        proof_version=1,
        expires_at=now - timedelta(seconds=1),
        chain_record=_record(proof_hash=bytes.fromhex("11" * 32)),
        now=now,
    )

    assert revoked is VerificationStatus.REVOKED
    assert expired is VerificationStatus.EXPIRED


def test_public_evidence_projection_is_an_explicit_valid_hash_allowlist() -> None:
    metadata: dict[str, object] = {
        "publicEvidences": [
            {
                "title": "Public PDF",
                "type": "OWNERSHIP",
                "sha256": "ab" * 32,
                "accessScope": "PUBLIC",
            },
            {
                "title": "Public preview",
                "type": "IMAGE",
                "sha256": "bc" * 32,
                "accessScope": "PUBLIC_PREVIEW",
            },
            {
                "title": "Legacy public flag",
                "type": "LEGACY",
                "sha256": "cd" * 32,
                "isPublic": True,
            },
            {
                "title": "Internal document",
                "type": "IDENTITY",
                "sha256": "de" * 32,
                "accessScope": "INTERNAL",
            },
            {
                "title": "Invalid",
                "type": "IMAGE",
                "sha256": "not-a-digest",
                "accessScope": "PUBLIC",
            },
            {
                "title": "Missing type",
                "sha256": "ef" * 32,
                "accessScope": "PUBLIC",
            },
        ],
        "privateEvidence": {"sha256": "ef" * 32},
        "ownerUserId": "private-user",
    }

    assert public_evidence_proofs(metadata) == (
        PublicEvidenceProof(
            title="Public PDF",
            evidence_type="OWNERSHIP",
            sha256="ab" * 32,
        ),
        PublicEvidenceProof(
            title="Public preview",
            evidence_type="IMAGE",
            sha256="bc" * 32,
        ),
    )


def test_verification_reports_not_found_and_temporary_chain_unavailability() -> None:
    async def scenario() -> None:
        metadata: dict[str, object] = {"schemaVersion": 1}
        snapshot: dict[str, object] = {}

        class UnavailableGateway:
            async def get_proof(self, asset_id: bytes, version: int) -> THVProofRecord:
                del asset_id, version
                raise BlockchainGatewayError("offline")

        context = VerificationContext(
            certificate_id=UUID("7eaec2d2-c99a-42c9-8f1e-71462ba01ea0"),
            certificate_number="CNS-2026-7EAEC2D2C99A",
            certificate_status=CertificateStatus.ACTIVE,
            asset_title="CNS",
            category_name="Brand",
            issued_at=datetime.now(UTC),
            expires_at=None,
            metadata_hash=hashlib.sha256(
                CertificateMetadataBuilder.canonical_bytes(metadata)
            ).hexdigest(),
            dossier_hash=snapshot_sha256(snapshot),
            metadata=metadata,
            dossier_snapshot=snapshot,
            version=1,
            proof_version=1,
            dossier_id=DOSSIER_ID,
            network="polygon",
            contract_address=None,
            transaction_hash=None,
            confirmations=0,
            confirmed_at=None,
        )

        async def missing(value: str) -> None:
            del value
            return None

        async def found(value: str) -> VerificationContext:
            del value
            return context

        missing_audit, missing_audit_session = _audit_dependencies()
        missing_service = PublicVerificationService(
            gateway=UnavailableGateway(),
            find_by_token=missing,
            find_by_number=missing,
            find_by_transaction=missing,
            audit=missing_audit,
            audit_session=missing_audit_session,
        )
        pending_audit, pending_audit_session = _audit_dependencies()
        pending_service = PublicVerificationService(
            gateway=UnavailableGateway(),
            find_by_token=found,
            find_by_number=found,
            find_by_transaction=found,
            audit=pending_audit,
            audit_session=pending_audit_session,
        )

        missing_result = await missing_service.verify_number("missing")
        pending_result = await pending_service.verify_number("CNS-2026-7EAEC2D2C99A")
        assert missing_result.status is VerificationStatus.NOT_FOUND
        assert pending_result.status is VerificationStatus.PENDING
        assert pending_result.network_available is False
        assert pending_result.event_name == "ProofRecorded"

        async def found_revoked(value: str) -> VerificationContext:
            del value
            return replace(context, certificate_status=CertificateStatus.REVOKED)

        revoked_audit, revoked_audit_session = _audit_dependencies()
        revoked_service = PublicVerificationService(
            gateway=UnavailableGateway(),
            find_by_token=found_revoked,
            find_by_number=found_revoked,
            find_by_transaction=found_revoked,
            audit=revoked_audit,
            audit_session=revoked_audit_session,
        )
        revoked_result = await revoked_service.verify_number(context.certificate_number)
        assert revoked_result.status is VerificationStatus.REVOKED
        assert revoked_result.network_available is False

    asyncio.run(scenario())


def test_public_verification_persists_only_allowlisted_result_metadata() -> None:
    async def scenario() -> None:
        engine = create_async_engine("sqlite+aiosqlite://")
        async with engine.begin() as connection:
            await connection.run_sync(cast(Table, AuditLog.__table__).create)
        sessions = async_sessionmaker(engine, expire_on_commit=False)
        session = sessions()

        class Gateway:
            async def get_proof(self, asset_id: bytes, version: int) -> THVProofRecord:
                del asset_id, version
                raise AssertionError("The gateway must not run for an unknown lookup.")

        async def missing(value: str) -> None:
            del value
            return None

        service = PublicVerificationService(
            gateway=Gateway(),
            find_by_token=missing,
            find_by_number=missing,
            find_by_transaction=missing,
            audit=AuditService(session),
            audit_session=session,
        )

        result = await service.verify_token("private-verification-token")

        assert result.status is VerificationStatus.NOT_FOUND
        async with sessions() as reader:
            audit = (await reader.scalars(select(AuditLog))).one()
            assert audit.action == "public.verification.completed"
            assert audit.resource_type == "certificate_verification"
            assert audit.resource_id == "unresolved"
            assert audit.after_json == {
                "lookup_type": "token",
                "status": "NOT_FOUND",
            }
            serialized = str(audit.after_json)
            assert "private-verification-token" not in serialized

        await session.close()
        await engine.dispose()

    asyncio.run(scenario())


def test_public_verification_fails_closed_when_audit_cannot_be_written() -> None:
    async def scenario() -> None:
        class Gateway:
            async def get_proof(self, asset_id: bytes, version: int) -> THVProofRecord:
                del asset_id, version
                raise AssertionError("The gateway must not run for an unknown lookup.")

        class FailingAudit:
            def record(self, **values: object) -> None:
                del values
                raise RuntimeError("audit unavailable")

        class Session:
            async def commit(self) -> None:
                raise AssertionError("Commit must not run after an audit failure.")

        async def missing(value: str) -> None:
            del value
            return None

        service = PublicVerificationService(
            gateway=Gateway(),
            find_by_token=missing,
            find_by_number=missing,
            find_by_transaction=missing,
            audit=FailingAudit(),  # type: ignore[arg-type]
            audit_session=Session(),  # type: ignore[arg-type]
        )

        with pytest.raises(RuntimeError, match="audit unavailable"):
            await service.verify_number("CNS-UNKNOWN")

    asyncio.run(scenario())


def test_verification_recomputes_metadata_instead_of_trusting_stored_hash() -> None:
    async def scenario() -> None:
        original_metadata = {"schemaVersion": 1, "asset": {"title": "Original"}}
        snapshot: dict[str, object] = {"dossier": {"code": "CNS-1"}}
        chain_metadata_hash = bytes.fromhex("22" * 32)

        class Gateway:
            async def get_proof(self, asset_id: bytes, version: int) -> THVProofRecord:
                del asset_id
                return _record(
                    proof_hash=bytes.fromhex(snapshot_sha256(snapshot)),
                    version=version,
                )

        context = VerificationContext(
            certificate_id=UUID("7eaec2d2-c99a-42c9-8f1e-71462ba01ea0"),
            certificate_number="CNS-2026-7EAEC2D2C99A",
            certificate_status=CertificateStatus.ACTIVE,
            asset_title="Tampered",
            category_name="Brand",
            issued_at=datetime.now(UTC),
            expires_at=None,
            metadata_hash=chain_metadata_hash.hex(),
            dossier_hash=snapshot_sha256(snapshot),
            metadata=original_metadata,
            dossier_snapshot=snapshot,
            version=1,
            proof_version=1,
            dossier_id=DOSSIER_ID,
            network="local",
            contract_address="0x" + "12" * 20,
            transaction_hash="0x" + "34" * 32,
            confirmations=1,
            confirmed_at=datetime.now(UTC),
            public_work_slug="bo-nhan-dien-cns",
        )

        async def find(value: str) -> VerificationContext:
            del value
            return context

        audit, audit_session = _audit_dependencies()
        service = PublicVerificationService(
            gateway=Gateway(),
            find_by_token=find,
            find_by_number=find,
            find_by_transaction=find,
            audit=audit,
            audit_session=audit_session,
        )

        result = await service.verify_number(context.certificate_number)
        assert result.issuer_label == "Đề cử Tinh Hoa Việt"

        assert result.status is VerificationStatus.MISMATCH
        assert result.public_work_slug == "bo-nhan-dien-cns"

    asyncio.run(scenario())


def _historical_context() -> VerificationContext:
    metadata: dict[str, object] = {"schemaVersion": 2, "certificateVersion": 1}
    snapshot: dict[str, object] = {"dossier": {"code": "THV-HISTORY-1"}}
    metadata_hash = hashlib.sha256(
        CertificateMetadataBuilder.canonical_bytes(metadata)
    ).hexdigest()
    dossier_hash = snapshot_sha256(snapshot)

    return VerificationContext(
        certificate_id=UUID("7eaec2d2-c99a-42c9-8f1e-71462ba01ea0"),
        certificate_number="CNS-2026-HISTORY",
        certificate_status=CertificateStatus.ACTIVE,
        asset_title="Historical version",
        category_name="Brand",
        issued_at=datetime.now(UTC),
        expires_at=None,
        metadata_hash=metadata_hash,
        dossier_hash=dossier_hash,
        metadata=metadata,
        dossier_snapshot=snapshot,
        version=1,
        proof_version=1,
        dossier_id=DOSSIER_ID,
        network="local",
        contract_address="0x" + "12" * 20,
        transaction_hash="0x" + "34" * 32,
        confirmations=1,
        confirmed_at=datetime.now(UTC),
        is_current_version=False,
    )


@pytest.mark.parametrize("lookup", ["token", "number", "transaction"])
@pytest.mark.parametrize("phase", ["get", "gateway", "set", "offline"])
def test_verification_rechecks_revocation_before_audit(lookup: str, phase: str) -> None:
    async def scenario() -> None:
        context = replace(
            _historical_context(),
            public_work_slug="demo",
            public_author_display_name="Demo",
        )
        current = context
        proof = _record(proof_hash=bytes.fromhex(context.dossier_hash))

        def revoke() -> None:
            nonlocal current
            current = replace(
                context,
                certificate_status=CertificateStatus.REVOKED,
                public_work_slug=None,
                public_author_display_name=None,
            )

        class Proof:
            async def get(self, key: str) -> THVProofRecord | None:
                if phase == "get":
                    revoke()
                    return proof
                return None

            async def get_proof(self, asset_id: bytes, version: int) -> THVProofRecord:
                if phase in {"gateway", "offline"}:
                    revoke()
                if phase == "offline":
                    raise BlockchainGatewayError("offline")
                return proof

            async def set(self, key: str, record: THVProofRecord) -> None:
                if phase == "set":
                    revoke()

        async def find(value: str) -> VerificationContext:
            return current

        audit, session = _audit_dependencies()
        service = PublicVerificationService(
            gateway=Proof(),
            cache=Proof(),
            find_by_token=find,
            find_by_number=find,
            find_by_transaction=find,
            audit=audit,
            audit_session=session,
        )
        result = await getattr(service, "verify_" + lookup)("synthetic")
        assert result.status is VerificationStatus.REVOKED
        assert result.public_work_slug is None
        assert result.public_author_display_name is None
        assert result.network_available == (phase != "offline")
        assert result.version == context.version
        audit.record.assert_called_once()
        assert audit.record.call_args.kwargs["after"]["status"] == "REVOKED"
        session.commit.assert_awaited_once()

    asyncio.run(scenario())


@pytest.mark.parametrize(
    "change", ["missing", "version", "expiry", "hidden", "integrity"]
)
def test_verification_projects_only_the_rechecked_version(change: str) -> None:
    async def scenario() -> None:
        original = replace(_historical_context(), public_work_slug="demo")
        latest = {
            "missing": None,
            "version": replace(original, version=2),
            "expiry": replace(
                original, expires_at=datetime.now(UTC) - timedelta(seconds=1)
            ),
            "hidden": replace(original, public_work_slug=None),
            "integrity": replace(original, metadata={"changed": True}),
        }[change]
        finder = AsyncMock(side_effect=[original, latest])
        gateway = AsyncMock()
        gateway.get_proof.return_value = _record(
            proof_hash=bytes.fromhex(original.dossier_hash)
        )
        audit, session = _audit_dependencies()
        service = PublicVerificationService(
            gateway=gateway,
            find_by_token=finder,
            find_by_number=finder,
            find_by_transaction=finder,
            audit=audit,
            audit_session=session,
        )
        result = await service.verify_token("synthetic")
        if change in {"missing", "version"}:
            assert result.status is VerificationStatus.NOT_FOUND
            assert result.asset_title is None
        elif change == "expiry":
            assert result.status is VerificationStatus.EXPIRED
        elif change == "integrity":
            assert result.status is VerificationStatus.MISMATCH
        else:
            assert result.status is VerificationStatus.VALID
            assert result.public_work_slug is None
        gateway.get_proof.assert_awaited_once()
        assert finder.await_count == 2
        assert finder.await_args_list[0] == finder.await_args_list[1]

    asyncio.run(scenario())


def test_historical_qr_reads_its_immutable_chain_version() -> None:
    async def scenario() -> None:
        context = _historical_context()
        dossier_hash = context.dossier_hash

        class Gateway:
            async def get_proof(self, asset_id: bytes, version: int) -> THVProofRecord:
                assert len(asset_id) == 32
                assert version == 1
                return _record(
                    proof_hash=bytes.fromhex(dossier_hash),
                    version=version,
                )

        async def find(value: str) -> VerificationContext:
            del value
            return context

        audit, audit_session = _audit_dependencies()
        service = PublicVerificationService(
            gateway=Gateway(),
            find_by_token=find,
            find_by_number=find,
            find_by_transaction=find,
            audit=audit,
            audit_session=audit_session,
        )

        result = await service.verify_token("historical-qr-token")
        assert result.status is VerificationStatus.VALID
        assert result.version == 1
        assert result.is_current_version is False

    asyncio.run(scenario())
