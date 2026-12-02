"""Store the ordered selection of featured works on member profiles."""

import sqlalchemy as sa

from alembic import op

revision = "0179_community_portfolio"
down_revision = "0178_community_usernames"
branch_labels = None
depends_on = None


def upgrade() -> None:
    op.add_column(
        "community_profiles",
        sa.Column(
            "featured_work_ids",
            sa.JSON(),
            nullable=False,
            server_default=sa.text("'[]'"),
        ),
    )


def downgrade() -> None:
    op.drop_column("community_profiles", "featured_work_ids")
