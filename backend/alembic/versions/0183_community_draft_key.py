"""Scope optional draft creation keys to their authors."""

import sqlalchemy as sa

from alembic import op

revision = "0183_community_draft_key"
down_revision = "0182_sqlite_username_index"
branch_labels = None
depends_on = None

_TABLE = "community_posts"
_INDEX = "uq_community_posts_author_creation_key"


def upgrade() -> None:
    op.add_column(_TABLE, sa.Column("creation_key", sa.Uuid(), nullable=True))
    op.add_column(
        _TABLE, sa.Column("creation_fingerprint", sa.String(64), nullable=True)
    )
    op.create_index(
        _INDEX,
        _TABLE,
        ["author_user_id", "creation_key"],
        unique=True,
        postgresql_where=sa.text("creation_key IS NOT NULL"),
        sqlite_where=sa.text("creation_key IS NOT NULL"),
    )


def downgrade() -> None:
    op.drop_index(_INDEX, table_name=_TABLE)
    op.drop_column(_TABLE, "creation_fingerprint")
    op.drop_column(_TABLE, "creation_key")
