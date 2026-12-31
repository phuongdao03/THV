import asyncio
import json
from datetime import UTC, datetime, timedelta
from pathlib import Path
from types import SimpleNamespace
from typing import Any, cast
from uuid import UUID, uuid4

import pytest
from pydantic import ValidationError
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from web3 import Web3
from web3.providers import AsyncBaseProvider
from web3.types import RPCEndpoint, RPCResponse

import app.modules.blockchain.proof_registry_gateway as proof_registry_gateway
from app.core.config import Settings
from app.db.base import Base
from app.db.outbox import OutboxEvent
from app.modules.auth.models import User, UserStatus
from app.modules.auth.security import OutboxPayloadCipher
from app.modules.auth.session_service import AuthPrincipal
from app.modules.blockchain.errors import (
    BlockchainConflictError,
    BlockchainForbiddenError,
    BlockchainUnavailableError,
)
from app.modules.blockchain.human_signing import normalize_wallet_address
from app.modules.blockchain.models import (
    BlockchainTransaction,
    BlockchainTransactionIntent,
    BlockchainTransactionIntentStatus,
    BlockchainTransactionStatus,
    BlockchainWalletLink,
    CertificateContentDraft,
)
from app.modules.blockchain.proof_registry_dependencies import (
    get_thv_proof_registry_service,
)
from app.modules.blockchain.proof_registry_gateway import (
    THVProofRecord,
    THVProofRegistryGateway,
)
from app.modules.blockchain.proof_registry_service import (
    THVProofRegistryService,
    derive_thv_asset_id,
)
from app.modules.blockchain.transport import (
    ChainTransaction,
    ProofRecordedEvent,
    TransactionReceipt,
)
from app.modules.council.models import (
    CouncilCase,
    CouncilCaseDecision,
    CouncilSession,
    CouncilSessionStatus,
)
from app.modules.dossiers.models import Category, Dossier, DossierStatus, DossierVersion
from app.modules.media.models import MediaAsset  # noqa: F401

NOW = datetime(2026, 8, 24, 12, 0, tzinfo=UTC)
CONTRACT = "0x" + "12" * 20
WALLET = normalize_wallet_address("0x" + "34" * 20) or ""
PAYLOAD = b"thv-proof-registry-calldata"
OUTBOX_KEY = b"proof-registry-outbox-key-32byte"


class ProofRegistryGateway:
    contract_address = CONTRACT

    def __init__(self) -> None:
        self.recorded = False
        self.transaction_available = True
        self.receipt_available = True
        self.receipt_calls = 0
        self.latest_block = 11
        self.transaction_hash = "0x" + "90" * 32
        self.transaction_recipient = CONTRACT
        self.transaction_data = PAYLOAD
        self.receipt_contract_address = CONTRACT
        self.asset_id = bytes(32)
        self.proof_hash = bytes(32)
        self.receipt_proof_hash_override: bytes | None = None
        self.version = 0

    async def has_verifier_role(self, wallet_address: str) -> bool:
        return wallet_address == WALLET

    async def get_proof(self, asset_id: bytes, version: int) -> THVProofRecord:
        return THVProofRecord(
            asset_id=asset_id,
            proof_hash=bytes.fromhex("ab" * 32) if self.recorded else bytes(32),
            version=version,
            recorded_at=int(NOW.timestamp()) if self.recorded else 0,
            signer=WALLET if self.recorded else "0x" + "00" * 20,
            exists=self.recorded,
        )

    def encode_record_proof(
        self,
        *,
        asset_id: bytes,
        proof_hash: bytes,
        version: int,
    ) -> bytes:
        assert len(asset_id) == 32
        assert len(proof_hash) == 32
        assert version > 0
        self.asset_id = asset_id
        self.proof_hash = proof_hash
        self.version = version
        return PAYLOAD

    async def estimate_gas(self, *, signer: str, payload: bytes) -> int:
        assert signer == WALLET
        assert payload == PAYLOAD
        return 88_000

    async def gas_price(self) -> int:
        return 1_000_000_000

    async def balance(self, wallet_address: str) -> int:
        assert wallet_address == WALLET
        return 10**18

    async def transaction(self, tx_hash: str) -> ChainTransaction | None:
        if tx_hash != self.transaction_hash or not self.transaction_available:
            return None
        self.recorded = True
        return ChainTransaction(
            transaction_hash=tx_hash,
            sender=WALLET,
            recipient=self.transaction_recipient,
            data=self.transaction_data,
            chain_id=31_337,
            value=0,
        )

    async def receipt(self, tx_hash: str) -> TransactionReceipt | None:
        self.receipt_calls += 1
        if tx_hash != self.transaction_hash or not self.receipt_available:
            return None
        return TransactionReceipt(
            transaction_hash=tx_hash,
            block_number=10,
            block_hash="0x" + "77" * 32,
            contract_address=self.receipt_contract_address,
            event_names=("ProofRecorded",),
            succeeded=True,
            proof_recorded_events=(
                ProofRecordedEvent(
                    asset_id=self.asset_id,
                    proof_hash=self.receipt_proof_hash_override or self.proof_hash,
                    version=self.version,
                    signer=WALLET,
                    timestamp=int(NOW.timestamp()),
                ),
            ),
        )

    async def latest_block_number(self) -> int:
        return self.latest_block

    async def find_recording(
        self,
        *,
        asset_id: bytes,
        proof_hash: bytes,
        version: int,
        recorded_at: int,
    ) -> object | None:
        if not self.recorded:
            return None
        assert asset_id == self.asset_id
        assert proof_hash == self.proof_hash
        assert version == self.version
        assert recorded_at == int(NOW.timestamp())
        return SimpleNamespace(
            transaction_hash=self.transaction_hash,
            block_number=10,
            block_hash="0x" + "77" * 32,
            signer=WALLET,
            recorded_at=recorded_at,
        )

    async def block_hash(self, block_number: int) -> str:
        assert block_number == 10
        return "0x" + "77" * 32


def _settings(**overrides: object) -> Settings:
    values: dict[str, object] = {
        "app_env": "local",
        "blockchain_network": "local",
        "blockchain_chain_id": 31_337,
        "certificate_contract_address": CONTRACT,
    }
    values.update(overrides)
    return Settings.model_validate(values)


def test_gateway_decodes_full_proof_recorded_event_payload() -> None:
    gateway = object.__new__(THVProofRegistryGateway)
    gateway.contract_address = Web3.to_checksum_address(CONTRACT)
    asset_id = bytes.fromhex("ab" * 32)
    proof_hash = bytes.fromhex("cd" * 32)
    version = 7
    timestamp = int(NOW.timestamp())
    log = {
        "address": CONTRACT,
        "topics": [
            Web3.keccak(text="ProofRecorded(bytes32,bytes32,uint64,address,uint64)"),
            asset_id,
            proof_hash,
            version.to_bytes(32, "big"),
        ],
        "data": bytes(12)
        + bytes.fromhex(WALLET.removeprefix("0x"))
        + timestamp.to_bytes(32, "big"),
    }
    event = gateway._proof_recorded_event(log)

    assert event == ProofRecordedEvent(
        asset_id=asset_id,
        proof_hash=proof_hash,
        version=version,
        signer=WALLET,
        timestamp=timestamp,
    )
    assert gateway._proof_recorded_event({**log, "address": "0x" + "56" * 20}) is None


def test_delegated_transaction_still_requires_the_authorized_wallet() -> None:
    transaction = ChainTransaction(
        transaction_hash="0x" + "90" * 32,
        sender="0x" + "56" * 20,
        recipient="0x" + "78" * 20,
        data=b"delegation-wrapper",
        chain_id=31_337,
        value=0,
    )

    assert not THVProofRegistryService._transaction_matches_intent(
        transaction,
        expected_wallet=WALLET,
        connected_wallet=WALLET,
        expected_contract=CONTRACT,
        expected_chain=31_337,
        expected_call_hash="00" * 32,
    )


def test_proof_lookup_rejects_wrong_chain_before_contract_read(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    from app.modules.blockchain.transport import BlockchainGatewayError

    requests: list[str] = []

    class WrongChainProvider(AsyncBaseProvider):
        async def make_request(self, method: RPCEndpoint, params: Any) -> RPCResponse:
            requests.append(method)
            assert method == "eth_chainId"
            return {"jsonrpc": "2.0", "id": 1, "result": "0x1"}

    monkeypatch.setattr(
        proof_registry_gateway, "AsyncHTTPProvider", lambda _url: WrongChainProvider()
    )
    gateway = THVProofRegistryGateway(
        rpc_url="https://registry.invalid",
        network="polygon",
        chain_id=137,
        contract_address=CONTRACT,
        abi_path=Path(__file__).resolve().parents[3]
        / "contracts"
        / "artifacts"
        / "THVProofRegistry.abi.json",
        allowed_networks={"polygon": 137},
        allowed_contracts={"polygon": {CONTRACT}},
    )
    with pytest.raises(BlockchainGatewayError, match="chain ID does not match"):
        asyncio.run(gateway.get_proof(bytes.fromhex("aa" * 32), 1))
    assert requests == ["eth_chainId"]


def test_gateway_reads_polygon_bor_block_with_extended_extra_data(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    class PolygonBlockProvider(AsyncBaseProvider):
        async def make_request(self, method: RPCEndpoint, params: Any) -> RPCResponse:
            del params
            if method == "eth_chainId":
                return {"jsonrpc": "2.0", "id": 1, "result": "0x89"}
            if method == "eth_getBlockByNumber":
                return {
                    "jsonrpc": "2.0",
                    "id": 1,
                    "result": {
                        "number": "0x2a",
                        "hash": "0x" + "77" * 32,
                        "extraData": "0x" + "11" * 105,
                    },
                }
            raise AssertionError(f"Unexpected RPC method: {method}")

    provider = PolygonBlockProvider()
    monkeypatch.setattr(
        proof_registry_gateway,
        "AsyncHTTPProvider",
        lambda _rpc_url: provider,
    )
    gateway = THVProofRegistryGateway(
        rpc_url="https://polygon-rpc.example",
        network="polygon",
        chain_id=137,
        contract_address=CONTRACT,
        abi_path=(
            Path(__file__).resolve().parents[3]
            / "contracts"
            / "artifacts"
            / "THVProofRegistry.abi.json"
        ),
        allowed_networks={"polygon": 137},
        allowed_contracts={"polygon": {CONTRACT}},
    )

    block_hash = asyncio.run(gateway.block_hash(42))

    assert block_hash == "0x" + "77" * 32


def test_gateway_recovers_recording_with_ten_block_log_windows(
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    asset_id = bytes.fromhex("ab" * 32)
    proof_hash = bytes.fromhex("cd" * 32)
    version = 7
    recorded_at = int(NOW.timestamp())
    transaction_hash = "0x" + "90" * 32
    block_hash = "0x" + "77" * 32

    class RecordingProvider(AsyncBaseProvider):
        def __init__(self) -> None:
            super().__init__()
            self.block_lookups = 0
            self.log_ranges: list[tuple[int, int]] = []

        async def make_request(self, method: RPCEndpoint, params: Any) -> RPCResponse:
            if method == "eth_chainId":
                return {"jsonrpc": "2.0", "id": 1, "result": "0x89"}
            if method == "eth_blockNumber":
                return {"jsonrpc": "2.0", "id": 1, "result": "0x28"}
            if method == "eth_getBlockByNumber":
                self.block_lookups += 1
                block_number = int(str(params[0]), 16)
                timestamp = (
                    recorded_at - 1
                    if block_number < 10
                    else recorded_at
                    if block_number <= 20
                    else recorded_at + 1
                )
                return {
                    "jsonrpc": "2.0",
                    "id": 1,
                    "result": {
                        "number": hex(block_number),
                        "hash": block_hash,
                        "timestamp": hex(timestamp),
                        "extraData": "0x" + "11" * 105,
                    },
                }
            if method == "eth_getLogs":
                log_filter = cast(dict[str, object], params[0])
                from_block = int(str(log_filter["fromBlock"]), 16)
                to_block = int(str(log_filter["toBlock"]), 16)
                self.log_ranges.append((from_block, to_block))
                if to_block - from_block + 1 > 10:
                    return {
                        "jsonrpc": "2.0",
                        "id": 1,
                        "error": {
                            "code": -32600,
                            "message": (
                                "Under the Free tier plan, you can make "
                                "eth_getLogs requests with up to a 10 block range."
                            ),
                        },
                    }
                topics = log_filter["topics"]
                assert topics == [
                    Web3.keccak(
                        text="ProofRecorded(bytes32,bytes32,uint64,address,uint64)"
                    ).to_0x_hex(),
                    "0x" + asset_id.hex(),
                    "0x" + proof_hash.hex(),
                    "0x" + version.to_bytes(32, "big").hex(),
                ]
                logs = []
                if from_block <= 20 <= to_block:
                    logs = [
                        {
                            "address": CONTRACT,
                            "topics": topics,
                            "data": "0x"
                            + (
                                bytes(12)
                                + bytes.fromhex(WALLET.removeprefix("0x"))
                                + recorded_at.to_bytes(32, "big")
                            ).hex(),
                            "blockNumber": "0x14",
                            "blockHash": block_hash,
                            "transactionHash": transaction_hash,
                            "transactionIndex": "0x0",
                            "logIndex": "0x0",
                            "removed": False,
                        }
                    ]
                return {
                    "jsonrpc": "2.0",
                    "id": 1,
                    "result": logs,
                }
            raise AssertionError(f"Unexpected RPC method: {method}")

    provider = RecordingProvider()
    monkeypatch.setattr(
        proof_registry_gateway,
        "AsyncHTTPProvider",
        lambda _rpc_url: provider,
    )
    gateway = THVProofRegistryGateway(
        rpc_url="https://polygon-rpc.example",
        network="polygon",
        chain_id=137,
        contract_address=CONTRACT,
        abi_path=(
            Path(__file__).resolve().parents[3]
            / "contracts"
            / "artifacts"
            / "THVProofRegistry.abi.json"
        ),
        allowed_networks={"polygon": 137},
        allowed_contracts={"polygon": {CONTRACT}},
    )

    recording = asyncio.run(
        gateway.find_recording(
            asset_id=asset_id,
            proof_hash=proof_hash,
            version=version,
            recorded_at=recorded_at,
        )
    )

    assert recording is not None
    assert recording.transaction_hash == transaction_hash
    assert recording.block_number == 20
    assert recording.block_hash == block_hash
    assert recording.signer == WALLET
    assert provider.block_lookups > 0
    assert provider.log_ranges == [(10, 19), (20, 29)]


def test_thv_proof_registry_is_disabled_without_a_contract_address() -> None:
    settings = _settings()

    assert settings.thv_proof_registry_contract_address == ""
    assert not settings.thv_proof_registry_configured


def test_thv_proof_registry_address_must_be_allowlisted_outside_local() -> None:
    with pytest.raises(ValidationError, match="THV proof registry contract address"):
        Settings.model_validate(
            {
                "app_env": "staging",
                "payment_provider": "payos",
                "payos_client_id": "client",
                "payos_api_key": "api-key",
                "payos_checksum_key": "checksum",
                "payos_return_url": "https://app.example/payments/return",
                "payos_cancel_url": "https://app.example/payments/cancel",
                "blockchain_network": "amoy",
                "blockchain_chain_id": 80_002,
                "certificate_contract_address": CONTRACT,
                "thv_proof_registry_contract_address": "0x" + "56" * 20,
                "blockchain_allowed_contract_addresses": CONTRACT,
            }
        )


def test_thv_proof_registry_dependency_fails_closed_when_disabled() -> None:
    async def exercise() -> None:
        dependency = get_thv_proof_registry_service(
            cast(AsyncSession, object()),
            _settings(),
        )
        with pytest.raises(BlockchainUnavailableError):
            await anext(dependency)

    asyncio.run(exercise())


def test_thv_proof_registry_dependency_fails_closed_for_invalid_runtime_config() -> (
    None
):
    async def exercise() -> None:
        dependency = get_thv_proof_registry_service(
            cast(AsyncSession, object()),
            _settings(
                thv_proof_registry_contract_address=CONTRACT,
                thv_proof_registry_contract_abi_path=Path(
                    "missing-proof-registry.abi.json"
                ),
            ),
        )
        with pytest.raises(BlockchainUnavailableError, match="configuration"):
            await anext(dependency)

    asyncio.run(exercise())


def test_thv_proof_registry_accepts_super_admin_without_a_duplicate_grant() -> None:
    service = object.__new__(THVProofRegistryService)
    moderator = AuthPrincipal(
        user_id=uuid4(),
        session_id=uuid4(),
        email="moderator@cnsgroup.vn",
        roles=("MODERATOR",),
        permissions=("blockchain.sign",),
    )
    super_admin_without_grant = AuthPrincipal(
        user_id=uuid4(),
        session_id=uuid4(),
        email="superadmin@cnsgroup.vn",
        roles=("SUPER_ADMIN",),
        permissions=(),
    )
    authorized_super_admin = AuthPrincipal(
        user_id=uuid4(),
        session_id=uuid4(),
        email="authorized-superadmin@cnsgroup.vn",
        roles=("SUPER_ADMIN",),
        permissions=("blockchain.sign",),
    )

    with pytest.raises(BlockchainForbiddenError):
        service._require_signer(moderator)
    service._require_signer(super_admin_without_grant)
    service._require_signer(authorized_super_admin)


def test_thv_asset_id_is_stable_and_does_not_expose_the_dossier_uuid() -> None:
    dossier_id = uuid4()

    assert derive_thv_asset_id(dossier_id) == derive_thv_asset_id(dossier_id)
    assert derive_thv_asset_id(dossier_id) != dossier_id.bytes
    assert derive_thv_asset_id(dossier_id) != derive_thv_asset_id(uuid4())


def test_static_abi_encodes_the_contract_record_proof_signature() -> None:
    gateway = THVProofRegistryGateway(
        rpc_url="http://127.0.0.1:8545",
        network="local",
        chain_id=31_337,
        contract_address=CONTRACT,
        abi_path=(
            Path(__file__).resolve().parents[3]
            / "contracts"
            / "artifacts"
            / "THVProofRegistry.abi.json"
        ),
        allowed_networks={"local": 31_337},
        allowed_contracts={"local": {CONTRACT}},
    )

    payload = gateway.encode_record_proof(
        asset_id=bytes.fromhex("11" * 32),
        proof_hash=bytes.fromhex("22" * 32),
        version=1,
    )

    assert payload[:4] == Web3.keccak(text="recordProof(bytes32,bytes32,uint64)")[:4]
    assert len(payload) == 4 + (32 * 3)


@pytest.mark.parametrize("delegated", [False, True])
def test_thv_proof_intent_requires_a_payment_ready_dossier_version(
    delegated: bool,
) -> None:
    async def exercise() -> None:
        engine = create_async_engine("sqlite+aiosqlite://")
        sessions = async_sessionmaker(engine, expire_on_commit=False)
        async with engine.begin() as connection:
            await connection.run_sync(Base.metadata.create_all)

        user = User(
            id=uuid4(),
            email="proof-signer@cnsgroup.vn",
            password_hash="unused",
            status=UserStatus.ACTIVE,
        )
        category = Category(id=uuid4(), code="PROOF", name="Proof")
        dossier = Dossier(
            id=uuid4(),
            code="THV-2026-PROOF-001",
            owner_user_id=user.id,
            category_id=category.id,
            title="Hồ sơ đã phê duyệt",
            current_version_no=1,
        )
        dossier._set_status_from_workflow(DossierStatus.APPROVED)
        dossier_version = DossierVersion(
            id=uuid4(),
            dossier_id=dossier.id,
            version_no=1,
            snapshot_json={},
            canonical_hash="ab" * 32,
            submitted_by=user.id,
            submitted_at=NOW,
        )
        wallet_link = BlockchainWalletLink(
            id=uuid4(),
            user_id=user.id,
            wallet_address=WALLET,
            chain_id=31_337,
            verified_at=NOW,
        )
        council_session = CouncilSession(
            id=uuid4(),
            code="THV-PROOF-APPROVAL",
            title="THV proof approval",
            scheduled_at=NOW,
            status=CouncilSessionStatus.CLOSED,
            quorum_required=1,
        )
        council_case = CouncilCase(
            id=uuid4(),
            session_id=council_session.id,
            dossier_id=dossier.id,
            dossier_version_id=dossier_version.id,
            decision=CouncilCaseDecision.APPROVE,
        )
        async with sessions() as session:
            session.add_all(
                [
                    user,
                    category,
                    dossier,
                    dossier_version,
                    wallet_link,
                    council_session,
                    council_case,
                ]
            )
            await session.commit()

        principal = AuthPrincipal(
            user_id=user.id,
            session_id=uuid4(),
            email=user.email,
            roles=("SUPER_ADMIN",),
            permissions=("blockchain.sign",),
        )
        gateway = ProofRegistryGateway()
        if delegated:
            gateway.transaction_recipient = "0x" + "56" * 20
            gateway.transaction_data = b"metamask-delegation-wrapper"
            gateway.receipt_contract_address = gateway.transaction_recipient
        issuance_requests: list[UUID] = []
        clock_time = [NOW]
        service = THVProofRegistryService(
            session=sessions(),
            gateway=cast(THVProofRegistryGateway, gateway),
            network="local",
            chain_id=31_337,
            contract_address=CONTRACT,
            signing_enabled=True,
            payload_cipher=OutboxPayloadCipher(key=OUTBOX_KEY, key_id="proof-key-v1"),
            required_confirmations=2,
            intent_ttl=timedelta(minutes=10),
            clock=lambda: clock_time[0],
            enqueue_certificate_issue=issuance_requests.append,
        )
        assert await service.signing_queue(principal) == []
        with pytest.raises(BlockchainConflictError, match="payment-ready"):
            await service.prepare_record_proof_intent(
                principal,
                dossier_id=dossier.id,
                version_no=1,
                connected_wallet=WALLET,
            )

        async with sessions() as session:
            stored = await session.get(Dossier, dossier.id)
            assert stored is not None
            stored.submission_fee_waived_at = NOW
            session.add(
                CertificateContentDraft(
                    dossier_id=dossier.id,
                    content_json={"title": "Approved dossier"},
                )
            )
            await session.commit()

        pending = await service.signing_queue(principal)
        assert len(pending) == 1
        assert pending[0].dossier_id == dossier.id
        assert pending[0].transaction_id is None
        assert pending[0].status is BlockchainTransactionStatus.CREATED

        with pytest.raises(
            BlockchainConflictError, match="Confirm certificate content"
        ):
            await service.prepare_record_proof_intent(
                principal,
                dossier_id=dossier.id,
                version_no=1,
                connected_wallet=WALLET,
            )
        async with sessions.begin() as session:
            draft = await session.get(CertificateContentDraft, dossier.id)
            assert draft is not None
            draft.confirmed_at = NOW

        intent = await service.prepare_record_proof_intent(
            principal,
            dossier_id=dossier.id,
            version_no=1,
            connected_wallet=WALLET,
        )
        async with sessions() as session:
            stored = await session.get(Dossier, dossier.id)
            assert stored is not None
            assert stored.status is DossierStatus.PAID
        assert intent.transaction_request == {
            "from": WALLET,
            "to": CONTRACT,
            "data": "0x" + PAYLOAD.hex(),
            "chainId": "0x7a69",
            "value": "0x0",
        }
        assert intent.proof_hash == "0x" + "ab" * 32
        assert intent.version == 1
        assert intent.transaction_id is not None
        assert intent.intent_id is not None

        clock_time[0] = NOW + timedelta(minutes=11)
        replacement_intent = await service.prepare_record_proof_intent(
            principal,
            dossier_id=dossier.id,
            version_no=1,
            connected_wallet=WALLET,
        )
        assert replacement_intent.intent_id != intent.intent_id
        gateway.transaction_available = False
        submitted = await service.submit_transaction(
            principal,
            transaction_id=intent.transaction_id,
            intent_id=intent.intent_id,
            transaction_hash=gateway.transaction_hash,
            connected_wallet=WALLET,
        )
        assert submitted.status is BlockchainTransactionStatus.BROADCAST
        assert submitted.tx_hash == gateway.transaction_hash
        async with sessions() as session:
            submitted_intent = await session.get(
                BlockchainTransactionIntent, intent.intent_id
            )
            replacement = await session.get(
                BlockchainTransactionIntent, replacement_intent.intent_id
            )
            assert submitted_intent is not None
            assert (
                submitted_intent.status is BlockchainTransactionIntentStatus.SUBMITTED
            )
            assert replacement is not None
            assert replacement.status is BlockchainTransactionIntentStatus.PREPARED
        clock_time[0] = NOW

        with pytest.raises(
            BlockchainConflictError, match="submitted proof transaction"
        ):
            await service.prepare_record_proof_intent(
                principal,
                dossier_id=dossier.id,
                version_no=1,
                connected_wallet=WALLET,
            )

        gateway.transaction_available = True
        gateway.receipt_available = False
        submitted = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
            reconcile=True,
        )
        assert submitted.status is BlockchainTransactionStatus.BROADCAST
        assert submitted.tx_hash == gateway.transaction_hash

        without_receipt = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
            reconcile=True,
        )
        assert without_receipt.status is BlockchainTransactionStatus.BROADCAST

        gateway.receipt_available = True
        gateway.latest_block = 10
        cached = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
        )
        assert cached.status is BlockchainTransactionStatus.BROADCAST
        assert cached.confirmations == 0
        without_confirmations = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
            reconcile=True,
        )
        assert without_confirmations.status is BlockchainTransactionStatus.BROADCAST
        assert without_confirmations.confirmations == 1

        # An earlier inconsistent RPC response can mark a mined transaction as
        # failed. A later canonical receipt must restore it without another signature.
        async with sessions() as session:
            stored_transaction = await session.get(
                BlockchainTransaction, intent.transaction_id
            )
            assert stored_transaction is not None
            stored_transaction.status = BlockchainTransactionStatus.FAILED
            stored_transaction.error_code = "CHAIN_REORG"
            await session.commit()

        gateway.receipt_available = False
        await service.reconcile_pending()
        still_failed = await service.transaction_status(
            principal, transaction_id=intent.transaction_id, reconcile=False
        )
        assert still_failed.status is BlockchainTransactionStatus.FAILED

        gateway.receipt_available = True
        await service.reconcile_pending()
        recovered_after_failure = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
            reconcile=False,
        )
        assert recovered_after_failure.status is BlockchainTransactionStatus.BROADCAST
        assert recovered_after_failure.error_code is None
        assert recovered_after_failure.confirmations == 1

        gateway.latest_block = 11

        # A mined transaction must not become confirmed if its event records
        # a different dossier hash, even after enough block confirmations.
        gateway.receipt_proof_hash_override = bytes.fromhex("cd" * 32)
        mismatched = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
            reconcile=True,
        )
        assert mismatched.status is BlockchainTransactionStatus.FAILED
        assert mismatched.error_code == "PROOF_EVENT_MISMATCH"
        assert issuance_requests == []
        gateway.receipt_proof_hash_override = None

        confirmed = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
            reconcile=True,
        )
        assert confirmed.status is BlockchainTransactionStatus.CONFIRMED
        assert confirmed.confirmations == 2
        assert issuance_requests == [dossier.id]
        confirmed_again = await service.transaction_status(
            principal,
            transaction_id=intent.transaction_id,
            reconcile=True,
        )
        assert confirmed_again.status is BlockchainTransactionStatus.CONFIRMED
        assert issuance_requests == [dossier.id]
        receipt_calls = gateway.receipt_calls
        await service.reconcile_pending()
        assert gateway.receipt_calls == receipt_calls
        assert await service.signing_queue(principal) == []
        async with sessions() as session:
            stored_transaction = await session.get(
                BlockchainTransaction, intent.transaction_id
            )
            assert stored_transaction is not None
            assert stored_transaction.receipt_event_name == "ProofRecorded"
            assert stored_transaction.signer_wallet_address == WALLET
            events = tuple(
                await session.scalars(
                    select(OutboxEvent).where(
                        OutboxEvent.event_type == "blockchain.anchored"
                    )
                )
            )
            assert len(events) == 1
            payload = json.loads(
                OutboxPayloadCipher(key=OUTBOX_KEY, key_id="proof-key-v1").decrypt(
                    nonce=events[0].payload_nonce,
                    ciphertext=events[0].payload_ciphertext,
                    event_type=events[0].event_type,
                    aggregate_id=events[0].aggregate_id,
                )
            )
            assert payload == {
                "dossier_id": str(dossier.id),
                "owner_user_id": str(user.id),
                "transaction_hash": gateway.transaction_hash,
                "transaction_id": str(intent.transaction_id),
            }

        # A wallet can mine the transaction while the browser loses the returned
        # hash. Reconciliation must recover the exact ProofRecorded event instead
        # of leaving the operator stuck at "waiting for MetaMask".
        gateway.recorded = False
        recovered_dossier = Dossier(
            id=uuid4(),
            code="THV-2026-PROOF-RECOVERED",
            owner_user_id=user.id,
            category_id=category.id,
            title="Proof mined while browser callback was lost",
            current_version_no=1,
        )
        recovered_dossier._set_status_from_workflow(DossierStatus.APPROVED)
        recovered_dossier._set_status_from_workflow(DossierStatus.PAID)
        recovered_version = DossierVersion(
            id=uuid4(),
            dossier_id=recovered_dossier.id,
            version_no=1,
            snapshot_json={},
            canonical_hash="ab" * 32,
            submitted_by=user.id,
            submitted_at=NOW,
        )
        recovered_case = CouncilCase(
            id=uuid4(),
            session_id=council_session.id,
            dossier_id=recovered_dossier.id,
            dossier_version_id=recovered_version.id,
            decision=CouncilCaseDecision.APPROVE,
        )
        async with sessions() as session:
            session.add_all([recovered_dossier, recovered_version, recovered_case])
            await session.commit()

        recovered_intent = await service.prepare_record_proof_intent(
            principal,
            dossier_id=recovered_dossier.id,
            version_no=1,
            connected_wallet=WALLET,
        )
        gateway.transaction_hash = "0x" + "91" * 32
        gateway.recorded = True
        with pytest.raises(BlockchainConflictError, match="already confirmed"):
            await service.prepare_record_proof_intent(
                principal,
                dossier_id=recovered_dossier.id,
                version_no=1,
                connected_wallet=WALLET,
            )
        recovered = await service.transaction_status(
            principal,
            transaction_id=recovered_intent.transaction_id,
            reconcile=False,
        )
        assert recovered.status is BlockchainTransactionStatus.CONFIRMED
        assert recovered.tx_hash == gateway.transaction_hash
        assert recovered.confirmations == 2
        assert issuance_requests == [dossier.id, recovered_dossier.id]
        async with sessions() as session:
            stored_recovered = await session.get(
                BlockchainTransaction, recovered_intent.transaction_id
            )
            assert stored_recovered is not None
            assert stored_recovered.receipt_event_name == "ProofRecorded"
            assert stored_recovered.tx_hash == gateway.transaction_hash

        gateway.recorded = False

        async with sessions() as session:
            stored = await session.get(Dossier, dossier.id)
            assert stored is not None
            stored._set_status_from_workflow(DossierStatus.UNDER_REVIEW)
            await session.commit()

        with pytest.raises(BlockchainConflictError, match="payment-ready"):
            await service.prepare_record_proof_intent(
                principal,
                dossier_id=dossier.id,
                version_no=1,
                connected_wallet=WALLET,
            )
        await engine.dispose()

    asyncio.run(exercise())
