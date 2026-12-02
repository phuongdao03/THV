"""Store an independent ordered selection of featured certificates."""

import sqlalchemy as sa

from alembic import op

revision = "0180_featured_certificates"
down_revision = "0179_community_portfolio"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "community_profiles",
        sa.Column(
            "featured_certificate_ids",
            sa.JSON(),
            nullable=False,
            server_default=sa.text("'[]'"),
        ),
    )


def downgrade() -> None:
    op.drop_column("community_profiles", "featured_certificate_ids")
