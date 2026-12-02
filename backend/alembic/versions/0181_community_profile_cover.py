"""Add owned, scanned cover media to community profiles."""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0181_community_profile_cover"
down_revision: str | None = "0180_featured_certificates"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


_PURPOSES_WITH_COMMUNITY_COVER = (
    "purpose IS NULL OR purpose IN "
    "('AVATAR', 'DOSSIER_EVIDENCE', 'PUBLIC_WORK', 'PUBLIC_COVER', "
    "'COMMUNITY_COVER', 'COMMUNITY_POST', 'HISTORICAL_NOMINATION', "
    "'CERTIFICATE_ARCHIVE_SCAN')"
)
_PURPOSES_WITHOUT_COMMUNITY_COVER = (
    "purpose IS NULL OR purpose IN "
    "('AVATAR', 'DOSSIER_EVIDENCE', 'PUBLIC_WORK', 'PUBLIC_COVER', "
    "'COMMUNITY_POST', 'HISTORICAL_NOMINATION', 'CERTIFICATE_ARCHIVE_SCAN')"
)


def upgrade() -> None:
    with op.batch_alter_table("media_assets") as batch:
        batch.drop_constraint("purpose_valid", type_="check")
        batch.create_check_constraint(
            "purpose_valid", _PURPOSES_WITH_COMMUNITY_COVER
        )

    with op.batch_alter_table("community_profiles") as batch:
        batch.add_column(
            sa.Column(
                "cover_media_id",
                sa.Uuid(),
                sa.ForeignKey("media_assets.id", ondelete="SET NULL"),
                nullable=True,
            )
        )
        batch.create_index(
            "uq_community_profiles_cover_media_id",
            ["cover_media_id"],
            unique=True,
        )


def downgrade() -> None:
    # Preserve uploaded files if the profile-cover feature is rolled back.
    op.execute(
        "UPDATE media_assets SET purpose = 'AVATAR' "
        "WHERE purpose = 'COMMUNITY_COVER'"
    )
    with op.batch_alter_table("community_profiles") as batch:
        batch.drop_index("uq_community_profiles_cover_media_id")
        batch.drop_column("cover_media_id")

    with op.batch_alter_table("media_assets") as batch:
        batch.drop_constraint("purpose_valid", type_="check")
        batch.create_check_constraint(
            "purpose_valid", _PURPOSES_WITHOUT_COMMUNITY_COVER
        )
