
import os
import sqlite3
from pathlib import Path

from flask import g
from config import Config


def get_db_connection(db_path: str | None = None) -> sqlite3.Connection:
    """Open a SQLite connection configured with Row factory."""
    target = Path(db_path or Config.DATABASE_PATH).resolve()

    if os.getenv("VERCEL") == "1":
        # Production: bundled database is read-only.
        conn = sqlite3.connect(
            f"{target.as_uri()}?mode=ro",
            uri=True
        )
    else:
        # Local development: allow writes and database creation.
        target.parent.mkdir(parents=True, exist_ok=True)
        conn = sqlite3.connect(str(target))

    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def get_db() -> sqlite3.Connection:
    """Return the per-request database connection."""
    if "db" not in g:
        g.db = get_db_connection()
    return g.db


def close_db(exception=None) -> None:
    """Close the per-request database connection."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db(db_path: str | None = None, schema_path: str | None = None) -> None:
    """Initialize the SQLite database schema."""
    schema_file = Path(schema_path or Config.SCHEMA_PATH)
    sql = schema_file.read_text(encoding="utf-8")
    conn = get_db_connection(db_path)

    try:
        conn.executescript(sql)
        companies_count = conn.execute(
            "SELECT COUNT(*) FROM companies"
        ).fetchone()[0]
        docsize_count = conn.execute(
            "SELECT COUNT(*) FROM companies_fts_docsize"
        ).fetchone()[0]

        if companies_count != docsize_count:
            conn.execute(
                "INSERT INTO companies_fts(companies_fts) VALUES('rebuild')"
            )

        conn.commit()
    finally:
        conn.close()
