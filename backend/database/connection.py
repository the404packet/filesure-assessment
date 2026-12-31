import sqlite3
from pathlib import Path
from flask import g
from config import Config


def get_db_connection(db_path: str | None = None) -> sqlite3.Connection:
    """Open a new SQLite connection configured with Row factory."""
    target = db_path or Config.DATABASE_PATH
    Path(target).parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(target)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON;")
    return conn


def get_db() -> sqlite3.Connection:
    """Return the per-request SQLite connection, creating it if needed."""
    if "db" not in g:
        g.db = get_db_connection()
    return g.db


def close_db(exception=None) -> None:
    """Close the per-request SQLite connection on teardown."""
    db = g.pop("db", None)
    if db is not None:
        db.close()


def init_db(db_path: str | None = None, schema_path: str | None = None) -> None:
    """Initialize the SQLite database schema from schema.sql."""
    schema_file = Path(schema_path or Config.SCHEMA_PATH)
    sql = schema_file.read_text(encoding="utf-8")
    conn = get_db_connection(db_path)
    try:
        conn.executescript(sql)
        # Ensure FTS5 index is populated if companies already exist
        companies_count = conn.execute("SELECT COUNT(*) FROM companies").fetchone()[0]
        docsize_count = conn.execute("SELECT COUNT(*) FROM companies_fts_docsize").fetchone()[0]
        if companies_count != docsize_count:
            conn.execute("INSERT INTO companies_fts(companies_fts) VALUES('rebuild')")
        conn.commit()
    finally:
        conn.close()
