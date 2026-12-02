import sqlite3
from pathlib import Path

import pytest
from alembic.config import Config

from alembic import command
from app.core.config import get_settings

BACKEND_ROOT = Path(__file__).resolve().parents[2]
PURPOSES_WITHOUT_COMMUNITY_COVER = (
    "'AVATAR', 'DOSSIER_EVIDENCE', 'PUBLIC_WORK', 'PUBLIC_COVER', "
    "'COMMUNITY_POST', 'HISTORICAL_NOMINATION', 'CERTIFICATE_ARCHIVE_SCAN'"
)


def test_community_portfolio_migrations_preserve_media_on_downgrade(
    tmp_path: Path,
    monkeypatch: pytest.MonkeyPatch,
) -> None:
    database_path = tmp_path / "community-portfolio.sqlite3"
    monkeypatch.setenv(
        "DATABASE_DIRECT_URL",
        f"sqlite+aiosqlite:///{database_path.as_posix()}",
    )
    monkeypatch.setenv("BLOCKCHAIN_NETWORK", "local")
    monkeypatch.setenv("BLOCKCHAIN_CHAIN_ID", "31337")
    get_settings.cache_clear()
    config = Config(BACKEND_ROOT / "alembic.ini")
    profile_ids = (
        "70000000000000000000000000000001",
        "70000000000000000000000000000002",
    )
    cover_ids = (
        "80000000000000000000000000000001",
        "80000000000000000000000000000002",
    )

    try:
        with sqlite3.connect(database_path) as connection:
            connection.execute(
                "CREATE TABLE alembic_version ("
                "version_num VARCHAR(32) NOT NULL PRIMARY KEY)"
            )
            connection.execute(
                "INSERT INTO alembic_version (version_num) VALUES (?)",
                ("0178_community_usernames",),
            )
            connection.execute(
                "CREATE TABLE community_profiles (user_id CHAR(32) PRIMARY KEY)"
            )
            connection.execute(
                "CREATE TABLE media_assets ("
                "id CHAR(32) PRIMARY KEY, purpose VARCHAR(64), "
                "CONSTRAINT ck_media_assets_purpose_valid CHECK ("
                "purpose IS NULL OR purpose IN "
                f"({PURPOSES_WITHOUT_COMMUNITY_COVER}))"
                ")"
            )
            connection.executemany(
                "INSERT INTO community_profiles (user_id) VALUES (?)",
                [(profile_id,) for profile_id in profile_ids],
            )

        command.upgrade(config, "0181_community_profile_cover")

        with sqlite3.connect(database_path) as connection:
            profile_columns = {
                row[1]
                for row in connection.execute(
                    "PRAGMA table_info(community_profiles)"
                )
            }
            defaults = connection.execute(
                "SELECT featured_work_ids, featured_certificate_ids, cover_media_id "
                "FROM community_profiles WHERE user_id = ?",
                (profile_ids[0],),
            ).fetchone()
            cover_foreign_keys = connection.execute(
                "PRAGMA foreign_key_list(community_profiles)"
            ).fetchall()
            cover_indexes = {
                row[1]
                for row in connection.execute(
                    "PRAGMA index_list(community_profiles)"
                )
            }

        assert {
            "featured_work_ids",
            "featured_certificate_ids",
            "cover_media_id",
        }.issubset(profile_columns)
        assert defaults == ("[]", "[]", None)
        assert any(
            row[2] == "media_assets"
            and row[3] == "cover_media_id"
            and row[6] == "SET NULL"
            for row in cover_foreign_keys
        )
        assert "uq_community_profiles_cover_media_id" in cover_indexes

        with sqlite3.connect(database_path) as connection:
            connection.execute("PRAGMA foreign_keys = ON")
            connection.execute(
                "INSERT INTO media_assets (id, purpose) VALUES (?, 'COMMUNITY_COVER')",
                (cover_ids[0],),
            )
            connection.execute(
                "INSERT INTO media_assets (id, purpose) VALUES (?, 'COMMUNITY_COVER')",
                (cover_ids[1],),
            )
            connection.execute(
                "UPDATE community_profiles SET cover_media_id = ? WHERE user_id = ?",
                (cover_ids[0], profile_ids[0]),
            )
            connection.execute(
                "UPDATE community_profiles SET cover_media_id = ? WHERE user_id = ?",
                (cover_ids[1], profile_ids[1]),
            )
            connection.execute(
                "DELETE FROM media_assets WHERE id = ?", (cover_ids[1],)
            )
            detached_pointer = connection.execute(
                "SELECT cover_media_id FROM community_profiles WHERE user_id = ?",
                (profile_ids[1],),
            ).fetchone()
        assert detached_pointer == (None,)

        command.downgrade(config, "0180_featured_certificates")

        with sqlite3.connect(database_path) as connection:
            profile_columns = {
                row[1]
                for row in connection.execute(
                    "PRAGMA table_info(community_profiles)"
                )
            }
            preserved_selections = connection.execute(
                "SELECT featured_work_ids, featured_certificate_ids "
                "FROM community_profiles WHERE user_id = ?",
                (profile_ids[0],),
            ).fetchone()
            preserved_media = connection.execute(
                "SELECT purpose FROM media_assets WHERE id = ?", (cover_ids[0],)
            ).fetchone()
            media_table = connection.execute(
                "SELECT sql FROM sqlite_master "
                "WHERE type = 'table' AND name = 'media_assets'"
            ).fetchone()
            assert media_table is not None
            revision = connection.execute(
                "SELECT version_num FROM alembic_version"
            ).fetchone()

        assert "cover_media_id" not in profile_columns
        assert preserved_selections == ("[]", "[]")
        assert preserved_media == ("AVATAR",)
        assert "COMMUNITY_COVER" not in media_table[0]
        assert revision == ("0180_featured_certificates",)

        with sqlite3.connect(database_path) as connection:
            with pytest.raises(sqlite3.IntegrityError):
                connection.execute(
                    "INSERT INTO media_assets (id, purpose) "
                    "VALUES (?, 'COMMUNITY_COVER')",
                    ("80000000000000000000000000000003",),
                )
    finally:
        get_settings.cache_clear()
