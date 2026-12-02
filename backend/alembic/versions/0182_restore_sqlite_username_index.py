"""Restore the username index dropped by SQLite batch table recreation."""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "0182_sqlite_username_index"
down_revision: str | None = "0181_community_profile_cover"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

_INDEX_NAME = "uq_community_profiles_username_ci"


def upgrade() -> None:
    if op.get_bind().dialect.name == "sqlite":
        op.create_index(
            _INDEX_NAME,
            "community_profiles",
            [sa.text("lower(username)")],
            unique=True,
        )


def downgrade() -> None:
    if op.get_bind().dialect.name == "sqlite":
        op.drop_index(_INDEX_NAME, table_name="community_profiles")
