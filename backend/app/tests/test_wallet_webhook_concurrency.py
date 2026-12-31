"""Wallet and dossier webhook tests for disposable local PostgreSQL."""

import asyncio
import multiprocessing
import os
from concurrent.futures import ProcessPoolExecutor
from uuid import UUID, uuid4

import pytest
from sqlalchemy import select, text
from sqlalchemy.engine import make_url
from sqlalchemy.exc import DBAPIError, IntegrityError
from sqlalchemy.ext.asyncio import AsyncEngine, AsyncSession, create_async_engine
from sqlalchemy.schema import CreateSchema, DropSchema

from app import main as _main  # noqa: F401  Register related models.
from app.db.base import Base
from app.modules.auth.models import Role, User, UserStatus
from app.modules.dossiers.models import Dossier, DossierStatus
from app.modules.notifications.models import Notification
from app.modules.payments.errors import (
    PaymentAmountMismatchError,
    PaymentInvalidWebhookError,
    PaymentProviderError,
)
from app.modules.payments.gateway import MockPaymentGateway
from app.modules.payments.models import PaymentEvent, PaymentOrder, PaymentStatus
from app.modules.payments.service import PaymentService
from app.modules.wallet.models import (
    Wallet,
    WalletJournal,
    WalletTopup,
    WalletTopupEvent,
)
from app.tests.test_payment_service import (
    DOSSIER_ID,
    NOW,
    LostCheckoutResponseGateway,
    _service,
    _webhook,
)

AMOUNT = 50_000
Callback = tuple[bytes, str, int]


def _engine(schema: str, *, worker: bool = False, timeout: str = "30s") -> AsyncEngine:
    target = make_url(os.environ["WALLET_TEST_DATABASE_URL"])
    if (
        target.drivername != "postgresql+asyncpg"
        or target.host not in {"127.0.0.1", "::1", "localhost"}
        or target.query
    ):
        pytest.fail("Expected a disposable local PostgreSQL URL without overrides")
    return create_async_engine(
        target,
        connect_args={
            "server_settings": {
                "search_path": f"{schema},public",
                "application_name": schema if worker else "wallet_test_control",
                "lock_timeout": timeout,
            }
        },
        execution_options={"schema_translate_map": {None: schema}},
    )


def _payments(
    session: AsyncSession, issue_queue: list[UUID] | None = None
) -> PaymentService:
    return PaymentService(
        session=session,
        gateway=MockPaymentGateway(
            webhook_secret="payment-secret", uuid_factory=lambda: "provider-order"
        ),
        provider_name="mock",
        amount_minor=AMOUNT,
        currency="VND",
        order_ttl_seconds=900,
        clock=lambda: NOW,
        enqueue_certificate_issue=issue_queue.append
        if issue_queue is not None
        else None,
    )


async def _deliver(
    engine: AsyncEngine, callback: Callback, order_id: UUID | None = None
) -> list[UUID]:
    issued: list[UUID] = []
    body, signature, stamp = callback
    async with AsyncSession(engine) as session:
        result = await _payments(session, issued).process_webhook(
            raw_body=body, signature=signature, timestamp=stamp
        )
        if order_id is None:
            assert result is None
        else:
            assert result is not None and result.id == order_id
            assert result.status is PaymentStatus.PAID
    return issued


def _worker(
    schema: str, callback: Callback, order_id: UUID | None
) -> tuple[int, list[UUID]]:
    # Never share a pool or an event loop across process boundaries.
    async def run() -> list[UUID]:
        engine = _engine(schema, worker=True)
        try:
            return await _deliver(engine, callback, order_id)
        finally:
            await engine.dispose()

    try:
        return os.getpid(), asyncio.run(run())
    except IntegrityError as exc:
        # Keep exception payloads and query parameters out of the process pipe.
        cause = exc.orig.__cause__
        constraint = getattr(cause, "constraint_name", "unknown")
        code = getattr(exc.orig, "sqlstate", "integrity error")
        raise AssertionError(f"{code} ({constraint})") from None


async def _race(
    engine: AsyncEngine, schema: str, callback: Callback, order_id: UUID | None = None
) -> list[UUID]:
    loop = asyncio.get_running_loop()
    with ProcessPoolExecutor(
        max_workers=2, mp_context=multiprocessing.get_context("spawn")
    ) as pool:
        async with engine.begin() as lock:
            table = WalletTopup if order_id is None else PaymentOrder
            await lock.execute(select(table.id).with_for_update())
            jobs = [
                loop.run_in_executor(pool, _worker, schema, callback, order_id)
                for _ in range(2)
            ]
            # A barrier before calling the service would allow sequential delivery.
            # Release the row only after both PostgreSQL sessions are blocked.
            async with asyncio.timeout(45):
                while True:
                    for job in jobs:
                        if job.done():
                            job.result()
                            pytest.fail("Callback returned before the row was released")
                    await lock.execute(text("SELECT pg_stat_clear_snapshot()"))
                    waiting = await lock.scalar(
                        text(
                            "SELECT count(*) FROM pg_stat_activity "
                            "WHERE application_name = :name "
                            "AND cardinality(pg_blocking_pids(pid)) > 0"
                        ),
                        {"name": schema},
                    )
                    if waiting == 2:
                        break
                    await asyncio.sleep(0.05)
        results = await asyncio.gather(*jobs)
        assert len({pid for pid, _ in results}) == 2
        return [item for _, issued in results for item in issued]


async def _check_topup(engine: AsyncEngine, schema: str) -> None:
    owner = uuid4()
    async with AsyncSession(engine, expire_on_commit=False) as session:
        async with session.begin():
            session.add(
                User(
                    id=owner,
                    email="wallet@example.test",
                    password_hash="unused",
                    status=UserStatus.ACTIVE,
                )
            )
        order = (
            await _payments(session)
            .wallet_service()
            .topup(owner, AMOUNT, "concurrent-deposit")
        )
    callback = _webhook(amount_minor=AMOUNT, order_code=order.order_code)
    body, _, stamp = callback
    with pytest.raises(PaymentInvalidWebhookError):
        await _deliver(engine, (body, "invalid", stamp))
    with pytest.raises(PaymentAmountMismatchError):
        await _deliver(
            engine, _webhook(amount_minor=AMOUNT - 1, order_code=order.order_code)
        )

    # Force a genuine lock timeout on the first valid attempt.
    async with engine.begin() as lock:
        await lock.execute(select(WalletTopup.id).with_for_update())
        impatient = _engine(schema, timeout="200ms")
        try:
            with pytest.raises(DBAPIError) as error:
                await _deliver(impatient, callback)
            assert error.value.orig.sqlstate == "55P03"
        finally:
            await impatient.dispose()
    async with AsyncSession(engine) as session:
        assert (await session.scalars(select(Wallet.balance_minor))).one() == 0
        assert (await session.scalars(select(WalletTopup.status))).one() == order.status
        assert await session.scalar(select(WalletJournal)) is None
        checkout = (await session.scalars(select(WalletTopupEvent))).one()
        assert checkout.topup_id == order.id
        assert checkout.event_type == "checkout.details"
        checkout_id = checkout.id
        assert await session.scalar(select(Notification)) is None

    assert await _race(engine, schema, callback) == []
    # Simulate a lost acknowledgement after commit and a provider retry.
    committed = None
    for replay in (False, True):
        if replay:
            await _deliver(engine, callback)
        async with AsyncSession(engine) as session:
            assert (await session.scalars(select(Wallet.balance_minor))).one() == AMOUNT
            assert (await session.scalars(select(WalletTopup.status))).one() == "PAID"
            events = (await session.scalars(select(WalletTopupEvent))).all()
            assert len(events) == 2
            (event,) = [item for item in events if item.id != checkout_id]
            assert event.event_type == "payment.paid"
            assert event.topup_id == order.id
            assert event.provider_event_id == "evt-paid-1"
            journal = (await session.scalars(select(WalletJournal))).one()
            assert journal.user_id == owner
            assert journal.kind == "TOPUP"
            assert journal.source_reference == f"topup:{order.id}"
            assert (journal.wallet_delta, journal.counter_delta) == (AMOUNT, -AMOUNT)
            assert journal.balance_after == AMOUNT
            notice = (await session.scalars(select(Notification))).one()
            assert notice.user_id == owner
            assert notice.type == "WALLET_TOPUP_PAID"
            assert notice.source_event_id == journal.id
            ids = (event.id, journal.id, notice.id)
            if replay:
                assert ids == committed
            else:
                committed = ids


async def _check_dossier(engine: AsyncEngine, schema: str, *, reserved: bool) -> None:
    gateway = (
        LostCheckoutResponseGateway(
            webhook_secret="payment-secret", uuid_factory=lambda: "provider-order"
        )
        if reserved
        else None
    )
    service, sessions, _, principal = await _service(gateway=gateway, engine=engine)
    try:
        create = service.create_order(
            principal, DOSSIER_ID, idempotency_key="duplicate-payment"
        )
        if reserved:
            with pytest.raises(PaymentProviderError):
                await create
        else:
            await create
    finally:
        await service.close()

    async with sessions() as session:
        order = (await session.scalars(select(PaymentOrder))).one()
        assert (order.provider_order_id is None) == reserved
        callback = _webhook(order_code=order.order_code if reserved else None)
    assert await _race(engine, schema, callback, order.id) == [DOSSIER_ID]
    async with sessions() as session:
        committed = (await session.scalars(select(PaymentEvent.id))).one()
    assert await _deliver(engine, callback, order.id) == []
    async with sessions() as session:
        payment = (await session.scalars(select(PaymentOrder))).one()
        assert payment.id == order.id and payment.status is PaymentStatus.PAID
        assert (
            await session.scalars(select(Dossier.status))
        ).one() is DossierStatus.PAID
        event = (await session.scalars(select(PaymentEvent))).one()
        assert event.id == committed
        assert event.payment_order_id == order.id
        assert event.provider_event_id == "evt-paid-1"
        assert event.processed_at is not None


@pytest.mark.parametrize("flow", ["topup", "dossier", "reserved"])
def test_postgres_duplicate_webhook_is_idempotent(flow: str) -> None:
    if not os.getenv("WALLET_TEST_DATABASE_URL"):
        pytest.skip("Requires a disposable local WALLET_TEST_DATABASE_URL")

    async def exercise() -> None:
        schema = f"wallet_test_{uuid4().hex}"
        engine = _engine(schema)
        try:
            async with engine.begin() as conn:
                await conn.execute(CreateSchema(schema))
                await conn.execute(text("CREATE EXTENSION IF NOT EXISTS citext"))
            try:
                async with engine.begin() as conn:
                    await conn.run_sync(Base.metadata.create_all)
                    if flow == "reserved":
                        # Match the role seeded by the PostgreSQL migrations.
                        await conn.execute(
                            Role.__table__.insert().values(
                                id=uuid4(), code="SUPER_ADMIN"
                            )
                        )
                if flow == "topup":
                    await _check_topup(engine, schema)
                else:
                    await _check_dossier(engine, schema, reserved=flow == "reserved")
            finally:
                async with engine.begin() as conn:
                    await conn.execute(DropSchema(schema, cascade=True))
        finally:
            await engine.dispose()

    asyncio.run(exercise())
