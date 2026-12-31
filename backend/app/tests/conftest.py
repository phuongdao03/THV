"""Keep the test process isolated from developer and production environment files."""

from __future__ import annotations

import os

# Application modules construct worker settings while pytest collects tests. Set a
# coherent local chain before those imports so a developer's Polygon `.env` cannot
# make the suite fail during collection. Individual configuration tests may still
# override these values explicitly.
os.environ["BLOCKCHAIN_NETWORK"] = "local"
os.environ["BLOCKCHAIN_CHAIN_ID"] = "31337"


def pytest_collection_finish() -> None:
    """Keep the bidirectional voting/ranking foreign keys valid in test subsets."""
    from app.db.base import Base

    tables = Base.metadata.tables
    if "voting_campaigns" in tables and "ranking_snapshots" not in tables:
        from app.modules.ranking import models as ranking_models  # noqa: F401
    if "ranking_snapshots" in tables and "voting_campaigns" not in tables:
        from app.modules.voting import models as voting_models  # noqa: F401
