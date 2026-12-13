"""Apply pending Alembic revisions when the API boots.

A deploy ships code and schema together, but a hosted Postgres only changes when
`alembic upgrade head` actually runs. When that step is skipped the API starts
fine and then fails at query time with errors such as
`column cart_items.created_at does not exist`.

Running the upgrade on startup keeps the deployed schema in step with the
models; the manual `alembic upgrade head` workflow still works for local work.
"""

import asyncio
import logging
import subprocess
import sys
from pathlib import Path

from app.config import app_settings

logger = logging.getLogger(__name__)

# backend/ — holds alembic.ini and the alembic/ directory. Resolved from this
# file so the upgrade works regardless of the process working directory.
BACKEND_ROOT = Path(__file__).resolve().parents[2]


def _upgrade_to_head() -> None:
    # A subprocess keeps Alembic's own logging setup (env.py loads alembic.ini
    # and calls fileConfig) and its `asyncio.run` out of the API process.
    completed = subprocess.run(
        [sys.executable, "-m", "alembic", "upgrade", "head"],
        cwd=BACKEND_ROOT,
        capture_output=True,
        text=True,
        timeout=300,
    )

    if completed.stdout.strip():
        logger.info(completed.stdout.strip())

    if completed.returncode != 0:
        logger.error(completed.stderr.strip())
        raise RuntimeError(
            "Database migrations failed. The API refuses to start against a "
            "schema that does not match the models; fix the migration and "
            "redeploy."
        )


async def run_migrations() -> None:
    if not app_settings.RUN_MIGRATIONS_ON_STARTUP:
        logger.info("Skipping database migrations (RUN_MIGRATIONS_ON_STARTUP=false)")
        return

    logger.info("Applying pending database migrations")
    await asyncio.to_thread(_upgrade_to_head)
    logger.info("Database schema is up to date")
