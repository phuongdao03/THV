from dataclasses import dataclass
from datetime import UTC, datetime
from typing import cast
from uuid import UUID

from sqlalchemy import and_, delete, exists, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.sql.elements import ColumnElement

from app.modules.blockchain.models import (
    BlockchainTransaction,
    BlockchainTransactionStatus,
    Certificate,
    CertificateStatus,
    CertificateVersion,
)
from app.modules.dossiers.models import Category, Dossier, DossierStatus, DossierVersion
from app.modules.historical_nominations.models import HistoricalNomination
from app.modules.media.models import MediaAsset, MediaStatus
from app.modules.organizations.models import Organization
from app.modules.public.cloudinary_variants import cloudinary_video_variant
from app.modules.public.cover import resolve_publication_cover
from app.modules.public.models import (
    DerivativeStatus,
    PublicationStatus,
    PublicMediaKind,
    PublicTag,
    PublicWork,
    PublicWorkMedia,
    PublicWorkSlugHistory,
    PublicWorkTag,
    PublicWorkVisibility,
)


def _thumbnail_url(media: PublicWorkMedia | None) -> str | None:
    if media is None or not media.derivative_url:
        return None
    if media.media_kind is PublicMediaKind.IMAGE:
        return (
            f"/api/v1/public/works/{media.public_work_id}/media/{media.id}?cover=true"
        )
    if media.media_kind is not PublicMediaKind.VIDEO:
        return media.derivative_url
    if media.derivative_url.startswith("/api/v1/public/works/"):
        # Serve the precomputed small frame, never decrypt a video per card view.
        return (
            f"/api/v1/public/works/{media.public_work_id}/media/{media.id}"
            f"?poster=true&v={media.poster_time_ms or 0}"
            if media.poster_ready
            else None
        )
    offset = (
        f"so_{media.poster_time_ms / 1000:g}"
        if media.poster_time_ms is not None
        else "so_auto"
    )
    return cloudinary_video_variant(
        media.derivative_url,
        transformation=f"{offset},q_auto,f_webp",
        extension="webp",
    )


def _as_utc(value: datetime) -> datetime:
    return value.replace(tzinfo=UTC) if value.tzinfo is None else value.astimezone(UTC)


def _exclude_test_dossiers() -> ColumnElement[bool]:
    return ~exists(
        select(1).where(
            Dossier.id == PublicWork.dossier_id,
            Dossier.is_test.is_(True),
        )
    )


@dataclass(frozen=True, slots=True)
class PublicWorkBackfillSource:
    dossier: Dossier
    certificate_id: UUID | None


@dataclass(frozen=True, slots=True)
class PublicWorkPublicationContext:
    work: PublicWork
    dossier: Dossier | None
    certificate: Certificate | None
    category: Category
    thumbnail: MediaAsset | None
    has_ready_video: bool
    has_ready_image: bool
    dossier_version: DossierVersion | None
    historical_nomination: HistoricalNomination | None = None


@dataclass(frozen=True, slots=True)
class PublicWorkListRow:
    work: PublicWork
    category: Category
    tags: tuple[PublicTag, ...]
    thumbnail_url: str | None
    thumbnail_alt_text: str | None


@dataclass(frozen=True, slots=True)
class PublicWorkDetailRow:
    work: PublicWork
    category: Category
    organization: Organization | None
    certificate: Certificate | None
    transaction: BlockchainTransaction | None
    tags: tuple[PublicTag, ...]


class PublicWorkRepository:
    def __init__(self, session: AsyncSession) -> None:
        self._session = session

    def add(self, work: PublicWork) -> None:
        self._session.add(work)

    def add_slug_history(self, history: PublicWorkSlugHistory) -> None:
        self._session.add(history)

    def add_tag(self, tag: PublicTag) -> None:
        self._session.add(tag)

    def add_category(self, category: Category) -> None:
        self._session.add(category)

    async def _ready_thumbnails(
        self, works: tuple[PublicWork, ...]
    ) -> dict[UUID, PublicWorkMedia]:
        work_ids = tuple(work.id for work in works)
        if not work_ids:
            return {}
        media_rows = await self._session.scalars(
            select(PublicWorkMedia)
            .where(
                PublicWorkMedia.public_work_id.in_(work_ids),
                PublicWorkMedia.media_kind.in_(
                    (PublicMediaKind.IMAGE, PublicMediaKind.VIDEO)
                ),
                or_(
                    PublicWorkMedia.derivative_status == DerivativeStatus.READY,
                    and_(
                        PublicWorkMedia.media_kind == PublicMediaKind.VIDEO,
                        PublicWorkMedia.derivative_status.in_(
                            (DerivativeStatus.PENDING, DerivativeStatus.PROCESSING)
                        ),
                        PublicWorkMedia.poster_ready.is_(True),
                        PublicWorkMedia.derivative_url.like(
                            "/api/v1/public/works/%/media/%"
                        ),
                    ),
                ),
                PublicWorkMedia.derivative_url.is_not(None),
            )
            .order_by(
                PublicWorkMedia.public_work_id,
                PublicWorkMedia.sort_order,
                PublicWorkMedia.created_at,
                PublicWorkMedia.id,
            )
        )
        candidates: dict[UUID, list[PublicWorkMedia]] = {
            work_id: [] for work_id in work_ids
        }
        for media in media_rows:
            candidates[media.public_work_id].append(media)
        selected: dict[UUID, PublicWorkMedia] = {}
        for work in works:
            explicit_cover = resolve_publication_cover(work, candidates[work.id])
            if explicit_cover is not None:
                selected[work.id] = explicit_cover
        return selected

    async def ready_cover_kind(
        self, work_id: UUID, media_asset_id: UUID
    ) -> PublicMediaKind | None:
        return cast(
            PublicMediaKind | None,
            await self._session.scalar(
                select(PublicWorkMedia.media_kind).where(
                    PublicWorkMedia.public_work_id == work_id,
                    PublicWorkMedia.media_asset_id == media_asset_id,
                    PublicWorkMedia.media_kind.in_(
                        (PublicMediaKind.IMAGE, PublicMediaKind.VIDEO)
                    ),
                    PublicWorkMedia.derivative_status == DerivativeStatus.READY,
                    PublicWorkMedia.derivative_url.is_not(None),
                )
            ),
        )

    async def get_by_id(
        self,
        work_id: UUID,
        *,
        for_update: bool = False,
    ) -> PublicWork | None:
        statement = select(PublicWork).where(
            PublicWork.id == work_id,
            PublicWork.deleted_at.is_(None),
        )
        if for_update:
            statement = statement.with_for_update().execution_options(
                populate_existing=True
            )
        return cast(PublicWork | None, await self._session.scalar(statement))

    async def get_by_slug(self, slug: str) -> PublicWork | None:
        return cast(
            PublicWork | None,
            await self._session.scalar(
                select(PublicWork).where(
                    PublicWork.slug == slug,
                    PublicWork.deleted_at.is_(None),
                )
            ),
        )

    async def find_published_public_id(self, slug: str) -> UUID | None:
        statement = select(PublicWork.id).where(
            PublicWork.slug == slug,
            _exclude_test_dossiers(),
            PublicWork.publication_status == PublicationStatus.PUBLISHED,
            PublicWork.visibility == PublicWorkVisibility.PUBLIC,
            PublicWork.deleted_at.is_(None),
        )
        return cast(UUID | None, await self._session.scalar(statement))

    async def get_by_dossier_id(self, dossier_id: UUID) -> PublicWork | None:
        return cast(
            PublicWork | None,
            await self._session.scalar(
                select(PublicWork).where(
                    PublicWork.dossier_id == dossier_id,
                    PublicWork.deleted_at.is_(None),
                )
            ),
        )

    async def list_admin_works(
        self,
        *,
        query: str | None,
        status: PublicationStatus | None,
        offset: int,
        limit: int,
    ) -> tuple[tuple[tuple[PublicWork, str], ...], int]:
        filters: list[ColumnElement[bool]] = [PublicWork.deleted_at.is_(None)]
        if status is not None:
            filters.append(PublicWork.publication_status == status)
        if query:
            escaped = (
                query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
            )
            pattern = f"%{escaped}%"
            filters.append(
                or_(
                    PublicWork.title.ilike(pattern, escape="\\"),
                    PublicWork.slug.ilike(pattern, escape="\\"),
                    Dossier.code.ilike(pattern, escape="\\"),
                    HistoricalNomination.code.ilike(pattern, escape="\\"),
                )
            )
        rows = await self._session.execute(
            select(
                PublicWork,
                func.coalesce(Dossier.code, HistoricalNomination.code),
            )
            .outerjoin(Dossier, Dossier.id == PublicWork.dossier_id)
            .outerjoin(
                HistoricalNomination,
                HistoricalNomination.id == PublicWork.historical_nomination_id,
            )
            .where(*filters)
            .order_by(PublicWork.updated_at.desc(), PublicWork.id.desc())
            .offset(offset)
            .limit(limit)
        )
        total = await self._session.scalar(
            select(func.count())
            .select_from(PublicWork)
            .outerjoin(Dossier, Dossier.id == PublicWork.dossier_id)
            .outerjoin(
                HistoricalNomination,
                HistoricalNomination.id == PublicWork.historical_nomination_id,
            )
            .where(*filters)
        )
        return tuple(rows.tuples()), int(total or 0)

    async def get_publication_context(
        self,
        work_id: UUID,
        *,
        for_update: bool = False,
        refresh: bool = False,
    ) -> PublicWorkPublicationContext | None:
        ready_video = exists(
            select(PublicWorkMedia.id).where(
                PublicWorkMedia.public_work_id == PublicWork.id,
                PublicWorkMedia.media_kind == PublicMediaKind.VIDEO,
                PublicWorkMedia.derivative_status == DerivativeStatus.READY,
                PublicWorkMedia.derivative_url.is_not(None),
            )
        )
        ready_image = exists(
            select(PublicWorkMedia.id)
            .join(MediaAsset, MediaAsset.id == PublicWorkMedia.media_asset_id)
            .where(
                PublicWorkMedia.public_work_id == PublicWork.id,
                PublicWorkMedia.media_kind == PublicMediaKind.IMAGE,
                PublicWorkMedia.derivative_status == DerivativeStatus.READY,
                PublicWorkMedia.derivative_url.is_not(None),
                MediaAsset.status == MediaStatus.ACTIVE,
                MediaAsset.deleted_at.is_(None),
            )
        )
        statement = (
            select(
                PublicWork,
                Dossier,
                Certificate,
                Category,
                MediaAsset,
                ready_video.label("has_ready_video"),
                ready_image.label("has_ready_image"),
                DossierVersion,
                HistoricalNomination,
            )
            .outerjoin(Dossier, Dossier.id == PublicWork.dossier_id)
            .join(Category, Category.id == PublicWork.category_id)
            .outerjoin(
                HistoricalNomination,
                HistoricalNomination.id == PublicWork.historical_nomination_id,
            )
            .outerjoin(Certificate, Certificate.id == PublicWork.certificate_id)
            .outerjoin(MediaAsset, MediaAsset.id == PublicWork.thumbnail_media_id)
            .outerjoin(
                DossierVersion,
                and_(
                    DossierVersion.dossier_id == Dossier.id,
                    DossierVersion.version_no == Dossier.current_version_no,
                ),
            )
            .where(
                PublicWork.id == work_id,
                PublicWork.deleted_at.is_(None),
            )
        )
        if for_update:
            statement = statement.with_for_update(of=PublicWork)
        if for_update or refresh:
            statement = statement.execution_options(populate_existing=True)
        row = (await self._session.execute(statement)).one_or_none()
        if row is None:
            return None
        return PublicWorkPublicationContext(
            work=row[0],
            dossier=row[1],
            certificate=row[2],
            category=row[3],
            thumbnail=row[4],
            has_ready_video=bool(row[5]),
            has_ready_image=bool(row[6]),
            dossier_version=row[7],
            historical_nomination=row[8],
        )

    async def claim_version(self, work: PublicWork, expected_version: int) -> bool:
        result = await self._session.execute(
            update(PublicWork)
            .where(
                PublicWork.id == work.id,
                PublicWork.version == expected_version,
            )
            .values(version=PublicWork.version + 1)
            .execution_options(synchronize_session=False)
        )
        if result.rowcount != 1:  # type: ignore[attr-defined]
            return False
        work.version = expected_version + 1
        return True

    async def list_due_publication_ids(
        self,
        *,
        now: datetime,
        limit: int,
    ) -> tuple[UUID, ...]:
        rows = await self._session.scalars(
            select(PublicWork.id)
            .where(
                PublicWork.publication_status == PublicationStatus.PENDING_PUBLICATION,
                _exclude_test_dossiers(),
                PublicWork.scheduled_publish_at.is_not(None),
                PublicWork.scheduled_publish_at <= now,
                PublicWork.deleted_at.is_(None),
            )
            .order_by(PublicWork.scheduled_publish_at, PublicWork.id)
            .limit(limit)
        )
        return tuple(rows.all())

    async def get_category(
        self, category_id: UUID, *, for_update: bool = False
    ) -> Category | None:
        statement = select(Category).where(Category.id == category_id)
        if for_update:
            statement = statement.with_for_update()
        return cast(Category | None, await self._session.scalar(statement))

    async def get_tag(
        self, tag_id: UUID, *, for_update: bool = False
    ) -> PublicTag | None:
        statement = select(PublicTag).where(PublicTag.id == tag_id)
        if for_update:
            statement = statement.with_for_update()
        return cast(PublicTag | None, await self._session.scalar(statement))

    async def category_slug_exists(
        self, slug: str, *, excluding: UUID | None = None
    ) -> bool:
        filters = [Category.slug == slug]
        if excluding is not None:
            filters.append(Category.id != excluding)
        return bool(await self._session.scalar(select(exists().where(*filters))))

    async def tag_slug_exists(
        self, slug: str, *, excluding: UUID | None = None
    ) -> bool:
        filters = [PublicTag.slug == slug]
        if excluding is not None:
            filters.append(PublicTag.id != excluding)
        return bool(await self._session.scalar(select(exists().where(*filters))))

    async def list_categories(self, *, public_only: bool) -> tuple[Category, ...]:
        filters = (
            (Category.is_active.is_(True), Category.slug.is_not(None))
            if public_only
            else ()
        )
        rows = await self._session.scalars(
            select(Category)
            .where(*filters)
            .order_by(Category.display_order, Category.name)
        )
        return tuple(rows.all())

    async def list_tags(self, *, public_only: bool) -> tuple[PublicTag, ...]:
        filters = (PublicTag.is_active.is_(True),) if public_only else ()
        rows = await self._session.scalars(
            select(PublicTag).where(*filters).order_by(PublicTag.name)
        )
        return tuple(rows.all())

    async def category_has_descendant(self, category_id: UUID, parent_id: UUID) -> bool:
        cursor: UUID | None = parent_id
        visited: set[UUID] = set()
        while cursor is not None:
            if cursor == category_id or cursor in visited:
                return True
            visited.add(cursor)
            cursor = await self._session.scalar(
                select(Category.parent_id).where(Category.id == cursor)
            )
        return False

    async def category_use_count(self, category_id: UUID) -> int:
        total = await self._session.scalar(
            select(func.count())
            .select_from(PublicWork)
            .where(
                PublicWork.category_id == category_id,
                PublicWork.deleted_at.is_(None),
                PublicWork.publication_status != PublicationStatus.ARCHIVED,
            )
        )
        return int(total or 0)

    async def replace_work_tags(
        self, public_work_id: UUID, tag_ids: tuple[UUID, ...]
    ) -> None:
        await self._session.execute(
            delete(PublicWorkTag).where(PublicWorkTag.public_work_id == public_work_id)
        )
        self._session.add_all(
            PublicWorkTag(public_work_id=public_work_id, tag_id=tag_id)
            for tag_id in tag_ids
        )

    async def list_work_tag_ids(self, public_work_id: UUID) -> tuple[UUID, ...]:
        rows = await self._session.scalars(
            select(PublicWorkTag.tag_id)
            .where(PublicWorkTag.public_work_id == public_work_id)
            .order_by(PublicWorkTag.tag_id)
        )
        return tuple(rows.all())

    async def list_public_works(
        self,
        *,
        query: str | None,
        category_slug: str | None,
        tag_slug: str | None,
        organization_id: UUID | None,
        published_from: datetime | None,
        published_to: datetime | None,
        sort: str,
        offset: int,
        limit: int,
        now: datetime,
        owner_user_id: UUID | None = None,
        work_ids: tuple[UUID, ...] | None = None,
        has_public_certificate: bool = False,
        certificate_ids: tuple[UUID, ...] | None = None,
    ) -> tuple[tuple[PublicWorkListRow, ...], int]:
        filters = [
            _exclude_test_dossiers(),
            PublicWork.publication_status == PublicationStatus.PUBLISHED,
            PublicWork.visibility == PublicWorkVisibility.PUBLIC,
            PublicWork.deleted_at.is_(None),
            PublicWork.published_at.is_not(None),
            Category.is_active.is_(True),
            Category.slug.is_not(None),
            or_(
                PublicWork.certificate_id.is_(None),
                Certificate.status != CertificateStatus.REVOKED,
            ),
        ]
        if owner_user_id is not None:
            filters.append(PublicWork.owner_user_id == owner_user_id)
        if work_ids is not None:
            filters.append(PublicWork.id.in_(work_ids))
        if has_public_certificate:
            filters.extend(
                (
                    PublicWork.show_certificate.is_(True),
                    Certificate.id.is_not(None),
                    Certificate.dossier_id == PublicWork.dossier_id,
                )
            )
        if certificate_ids is not None:
            filters.append(Certificate.id.in_(certificate_ids))
        if query:
            escaped = (
                query.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")
            )
            pattern = f"%{escaped}%"
            filters.append(
                or_(
                    PublicWork.title.ilike(pattern, escape="\\"),
                    PublicWork.short_description.ilike(pattern, escape="\\"),
                    PublicWork.author_display_name.ilike(pattern, escape="\\"),
                )
            )
        if category_slug:
            filters.append(Category.slug == category_slug)
        if organization_id:
            filters.append(PublicWork.organization_id == organization_id)
        if published_from:
            filters.append(PublicWork.published_at >= published_from)
        if published_to:
            filters.append(PublicWork.published_at <= published_to)
        if tag_slug:
            filters.append(
                exists(
                    select(PublicWorkTag.tag_id)
                    .join(PublicTag, PublicTag.id == PublicWorkTag.tag_id)
                    .where(
                        PublicWorkTag.public_work_id == PublicWork.id,
                        PublicTag.slug == tag_slug,
                        PublicTag.is_active.is_(True),
                    )
                )
            )
        featured = and_(
            PublicWork.featured_at.is_not(None),
            PublicWork.featured_at <= now,
            or_(
                PublicWork.featured_until.is_(None),
                PublicWork.featured_until > now,
            ),
        )
        orders = {
            "newest": (PublicWork.published_at.desc(), PublicWork.id.desc()),
            "popular": (
                PublicWork.view_count.desc(),
                PublicWork.published_at.desc(),
                PublicWork.id.desc(),
            ),
            "featured": (
                featured.desc(),
                PublicWork.featured_at.desc().nullslast(),
                PublicWork.published_at.desc(),
                PublicWork.id.desc(),
            ),
        }
        base = (
            select(PublicWork, Category)
            .join(Category, Category.id == PublicWork.category_id)
            .outerjoin(Certificate, Certificate.id == PublicWork.certificate_id)
        )
        rows = (
            await self._session.execute(
                base.where(*filters).order_by(*orders[sort]).offset(offset).limit(limit)
            )
        ).all()
        total = await self._session.scalar(
            select(func.count())
            .select_from(PublicWork)
            .join(Category, Category.id == PublicWork.category_id)
            .outerjoin(Certificate, Certificate.id == PublicWork.certificate_id)
            .where(*filters)
        )
        result_ids = tuple(row[0].id for row in rows)
        tags_by_work: dict[UUID, list[PublicTag]] = {
            work_id: [] for work_id in result_ids
        }
        if result_ids:
            tag_rows = await self._session.execute(
                select(PublicWorkTag.public_work_id, PublicTag)
                .join(PublicTag, PublicTag.id == PublicWorkTag.tag_id)
                .where(
                    PublicWorkTag.public_work_id.in_(result_ids),
                    PublicTag.is_active.is_(True),
                )
                .order_by(PublicTag.name, PublicTag.id)
            )
            for work_id, tag in tag_rows.tuples():
                tags_by_work[work_id].append(tag)
        thumbnails = await self._ready_thumbnails(tuple(row[0] for row in rows))

        def to_list_row(work: PublicWork, category: Category) -> PublicWorkListRow:
            selected = thumbnails.get(work.id)
            return PublicWorkListRow(
                work,
                category,
                tuple(tags_by_work[work.id]),
                _thumbnail_url(selected),
                selected.alt_text if selected else None,
            )

        return (
            tuple(to_list_row(row[0], row[1]) for row in rows),
            int(total or 0),
        )

    async def list_featured_public_works(
        self,
        *,
        now: datetime,
        limit: int,
    ) -> tuple[PublicWorkListRow, ...]:
        rows, _ = await self.list_public_works(
            query=None,
            category_slug=None,
            tag_slug=None,
            organization_id=None,
            published_from=None,
            published_to=None,
            sort="featured",
            offset=0,
            limit=limit,
            now=now,
        )
        return tuple(
            row
            for row in rows
            if row.work.featured_at is not None
            and _as_utc(row.work.featured_at) <= now
            and (
                row.work.featured_until is None
                or _as_utc(row.work.featured_until) > now
            )
        )

    async def all_work_ids_are_public(self, work_ids: tuple[UUID, ...]) -> bool:
        if not work_ids:
            return True
        total = await self._session.scalar(
            select(func.count())
            .select_from(PublicWork)
            .where(
                PublicWork.id.in_(work_ids),
                _exclude_test_dossiers(),
                PublicWork.publication_status == PublicationStatus.PUBLISHED,
                PublicWork.visibility == PublicWorkVisibility.PUBLIC,
                PublicWork.deleted_at.is_(None),
            )
        )
        return int(total or 0) == len(work_ids)

    async def detail_visibility(
        self, work_id: UUID, related_ids: tuple[UUID, ...], *, now: datetime
    ) -> dict[UUID, PublicWorkVisibility]:
        # Select columns directly: the session may still hold entities loaded
        # before the cache operation. Only the requested work may be unlisted.
        rows = await self._session.execute(
            select(PublicWork.id, PublicWork.visibility)
            .join(Category, Category.id == PublicWork.category_id)
            .where(
                PublicWork.id.in_((work_id, *related_ids)),
                _exclude_test_dossiers(),
                PublicWork.publication_status == PublicationStatus.PUBLISHED,
                PublicWork.deleted_at.is_(None),
                PublicWork.published_at.is_not(None),
                or_(
                    and_(
                        PublicWork.id == work_id,
                        PublicWork.visibility.in_(
                            (PublicWorkVisibility.PUBLIC, PublicWorkVisibility.UNLISTED)
                        ),
                    ),
                    and_(
                        PublicWork.visibility == PublicWorkVisibility.PUBLIC,
                        PublicWork.published_at <= now,
                        Category.is_active.is_(True),
                    ),
                ),
            )
        )
        return {key: visibility for key, visibility in rows}

    async def get_public_work_detail(self, work_id: UUID) -> PublicWorkDetailRow | None:
        row = (
            await self._session.execute(
                select(
                    PublicWork,
                    Category,
                    Organization,
                    Certificate,
                    BlockchainTransaction,
                )
                .join(Category, Category.id == PublicWork.category_id)
                .outerjoin(
                    Organization,
                    Organization.id == PublicWork.organization_id,
                )
                .outerjoin(Certificate, Certificate.id == PublicWork.certificate_id)
                .outerjoin(
                    CertificateVersion,
                    (CertificateVersion.certificate_id == Certificate.id)
                    & (CertificateVersion.version_no == Certificate.current_version_no),
                )
                .outerjoin(
                    BlockchainTransaction,
                    BlockchainTransaction.id
                    == CertificateVersion.blockchain_transaction_id,
                )
                .where(
                    PublicWork.id == work_id,
                    _exclude_test_dossiers(),
                    PublicWork.deleted_at.is_(None),
                )
            )
        ).one_or_none()
        if row is None:
            return None
        tag_rows = await self._session.scalars(
            select(PublicTag)
            .join(PublicWorkTag, PublicWorkTag.tag_id == PublicTag.id)
            .where(
                PublicWorkTag.public_work_id == work_id,
                PublicTag.is_active.is_(True),
            )
            .order_by(PublicTag.name, PublicTag.id)
        )
        return PublicWorkDetailRow(
            work=row[0],
            category=row[1],
            organization=row[2],
            certificate=row[3],
            transaction=row[4],
            tags=tuple(tag_rows.all()),
        )

    async def list_related_public_works(
        self,
        *,
        work_id: UUID,
        category_id: UUID,
        tag_ids: tuple[UUID, ...],
        now: datetime,
        limit: int = 4,
    ) -> tuple[PublicWorkListRow, ...]:
        tag_match = exists(
            select(PublicWorkTag.tag_id).where(
                PublicWorkTag.public_work_id == PublicWork.id,
                PublicWorkTag.tag_id.in_(tag_ids),
            )
        )
        relation_filter = (
            PublicWork.category_id == category_id
            if not tag_ids
            else or_(PublicWork.category_id == category_id, tag_match)
        )
        rows = (
            await self._session.execute(
                select(PublicWork, Category)
                .join(Category, Category.id == PublicWork.category_id)
                .where(
                    PublicWork.id != work_id,
                    _exclude_test_dossiers(),
                    PublicWork.publication_status == PublicationStatus.PUBLISHED,
                    PublicWork.visibility == PublicWorkVisibility.PUBLIC,
                    PublicWork.published_at.is_not(None),
                    PublicWork.published_at <= now,
                    PublicWork.deleted_at.is_(None),
                    Category.is_active.is_(True),
                    relation_filter,
                )
                .order_by(
                    PublicWork.featured_at.desc().nullslast(),
                    PublicWork.published_at.desc(),
                    PublicWork.id,
                )
                .limit(max(limit * 5, limit))
            )
        ).all()
        work_ids = tuple(row[0].id for row in rows)
        tags_by_work: dict[UUID, list[PublicTag]] = {
            candidate_id: [] for candidate_id in work_ids
        }
        if work_ids:
            tag_rows = await self._session.execute(
                select(PublicWorkTag.public_work_id, PublicTag)
                .join(PublicTag, PublicTag.id == PublicWorkTag.tag_id)
                .where(
                    PublicWorkTag.public_work_id.in_(work_ids),
                    PublicTag.is_active.is_(True),
                )
                .order_by(PublicTag.name, PublicTag.id)
            )
            for candidate_id, tag in tag_rows.tuples():
                tags_by_work[candidate_id].append(tag)
        requested_tags = set(tag_ids)
        ranked = sorted(
            rows,
            key=lambda row: len(
                requested_tags & {tag.id for tag in tags_by_work[row[0].id]}
            ),
            reverse=True,
        )
        selected_rows = ranked[:limit]
        thumbnails = await self._ready_thumbnails(
            tuple(work for work, _category in selected_rows)
        )
        return tuple(
            PublicWorkListRow(
                work,
                category,
                tuple(tags_by_work[work.id]),
                _thumbnail_url(thumbnails.get(work.id)),
                thumbnails[work.id].alt_text if work.id in thumbnails else None,
            )
            for work, category in selected_rows
        )

    async def count_sitemap_works(self, *, now: datetime) -> int:
        total = await self._session.scalar(
            select(func.count())
            .select_from(PublicWork)
            .join(Category, Category.id == PublicWork.category_id)
            .where(
                _exclude_test_dossiers(),
                PublicWork.publication_status == PublicationStatus.PUBLISHED,
                PublicWork.visibility == PublicWorkVisibility.PUBLIC,
                PublicWork.published_at.is_not(None),
                PublicWork.published_at <= now,
                PublicWork.deleted_at.is_(None),
                Category.is_active.is_(True),
            )
        )
        return int(total or 0)

    async def list_sitemap_works(
        self,
        *,
        now: datetime,
        offset: int,
        limit: int,
    ) -> tuple[PublicWork, ...]:
        return tuple(
            (
                await self._session.scalars(
                    select(PublicWork)
                    .join(Category, Category.id == PublicWork.category_id)
                    .where(
                        _exclude_test_dossiers(),
                        PublicWork.publication_status == PublicationStatus.PUBLISHED,
                        PublicWork.visibility == PublicWorkVisibility.PUBLIC,
                        PublicWork.published_at.is_not(None),
                        PublicWork.published_at <= now,
                        PublicWork.deleted_at.is_(None),
                        Category.is_active.is_(True),
                    )
                    .order_by(PublicWork.id)
                    .offset(offset)
                    .limit(limit)
                )
            ).all()
        )

    async def slug_exists(self, slug: str) -> bool:
        current = exists(select(PublicWork.id).where(PublicWork.slug == slug))
        historical = exists(
            select(PublicWorkSlugHistory.id).where(PublicWorkSlugHistory.slug == slug)
        )
        return bool(await self._session.scalar(select(current | historical)))

    async def resolve_slug(self, slug: str) -> tuple[PublicWork, bool] | None:
        try:
            work_id = UUID(slug)
        except ValueError:
            work_id = None
        if work_id is not None:
            current_by_id = cast(
                PublicWork | None,
                await self._session.scalar(
                    select(PublicWork).where(
                        PublicWork.id == work_id,
                        PublicWork.deleted_at.is_(None),
                    )
                ),
            )
            if current_by_id is not None:
                return current_by_id, False

        current = cast(
            PublicWork | None,
            await self._session.scalar(
                select(PublicWork).where(
                    PublicWork.slug == slug,
                    PublicWork.deleted_at.is_(None),
                )
            ),
        )
        if current is not None:
            return current, True
        historical = await self._session.execute(
            select(PublicWork)
            .join(
                PublicWorkSlugHistory,
                PublicWorkSlugHistory.public_work_id == PublicWork.id,
            )
            .where(
                PublicWorkSlugHistory.slug == slug,
                PublicWork.deleted_at.is_(None),
            )
        )
        work = historical.scalar_one_or_none()
        return (work, True) if work is not None else None

    async def list_backfill_sources(
        self,
        *,
        after: UUID | None,
        limit: int,
    ) -> tuple[PublicWorkBackfillSource, ...]:
        certificate_id = (
            select(Certificate.id)
            .where(Certificate.dossier_id == Dossier.id)
            .order_by(Certificate.issued_at.desc(), Certificate.id.desc())
            .limit(1)
            .scalar_subquery()
        )
        confirmed_current_proof = exists(
            select(BlockchainTransaction.id)
            .join(
                DossierVersion,
                DossierVersion.id == BlockchainTransaction.dossier_version_id,
            )
            .where(
                BlockchainTransaction.dossier_id == Dossier.id,
                DossierVersion.dossier_id == Dossier.id,
                DossierVersion.version_no == Dossier.current_version_no,
                BlockchainTransaction.method == "recordProof",
                BlockchainTransaction.status == BlockchainTransactionStatus.CONFIRMED,
                BlockchainTransaction.tx_hash.is_not(None),
            )
        )
        cursor_filter = () if after is None else (Dossier.id > after,)
        rows = await self._session.execute(
            select(Dossier, certificate_id.label("certificate_id"))
            .where(
                or_(
                    Dossier.status.in_(
                        (
                            DossierStatus.CERTIFICATE_ISSUED,
                            DossierStatus.PUBLISHED,
                        )
                    ),
                    confirmed_current_proof,
                ),
                Dossier.deleted_at.is_(None),
                ~exists(
                    select(PublicWork.id).where(PublicWork.dossier_id == Dossier.id)
                ),
                *cursor_filter,
            )
            .order_by(Dossier.id)
            .limit(limit)
        )
        return tuple(
            PublicWorkBackfillSource(dossier=row[0], certificate_id=row[1])
            for row in rows.tuples().all()
        )
