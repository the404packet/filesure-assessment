import argparse
import csv
import sqlite3
import sys
from datetime import datetime
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
PROJECT_ROOT = BACKEND_DIR.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from config import ALLOWED_STATES, ALLOWED_STATUSES, Config
from database.connection import get_db_connection, init_db

REQUIRED_HEADERS = {
    "company_number",
    "name",
    "old_name",
    "state",
    "incorporated",
    "status",
    "paid_up_capital_inr",
}

DATE_FORMATS = ("%Y-%m-%d", "%d-%m-%Y", "%d/%m/%Y", "%Y/%m/%d")
BATCH_SIZE = 250


def normalize_name(value: str | None) -> str | None:
    """Trim, collapse whitespace, and lowercase for normalized name search."""
    if value is None:
        return None
    cleaned = " ".join(value.strip().split())
    return cleaned.lower() if cleaned else None


def normalize_enum_value(value: str | None) -> str:
    """Trim whitespace, capitalize first letter of every word, lowercase remaining."""
    if not value:
        return ""
    words = value.strip().split()
    return " ".join(word[0].upper() + word[1:].lower() for word in words if word)


def parse_date_iso(value: str | None) -> str | None:
    """Parse an incorporation date string into YYYY-MM-DD."""
    if not value:
        return None
    cleaned = value.strip()
    for fmt in DATE_FORMATS:
        try:
            return datetime.strptime(cleaned, fmt).strftime("%Y-%m-%d")
        except ValueError:
            continue
    return None


def parse_capital(value: str | None) -> int | None:
    """Parse paid-up capital into a non-negative integer."""
    if value is None:
        return None
    cleaned = value.strip().replace(",", "")
    if not cleaned:
        return None
    try:
        amount = int(cleaned)
    except ValueError:
        return None
    if amount < 0:
        return None
    return amount


def validate_and_transform_row(
    row: dict[str, str],
    row_num: int,
    seen_company_numbers: set[str],
    existing_company_numbers: set[str],
) -> tuple[str, tuple | None, str | None]:
    """
    Validate and transform a CSV row.
    Returns (outcome, record_tuple, message) where outcome is 'valid', 'skipped', or 'invalid'.
    """
    company_number = (row.get("company_number") or "").strip()
    if not company_number:
        return "invalid", None, f"Row {row_num}: missing company_number"

    if company_number in seen_company_numbers:
        return (
            "skipped",
            None,
            f"Row {row_num} ({company_number}): duplicate company_number in CSV",
        )
    if company_number in existing_company_numbers:
        return (
            "skipped",
            None,
            f"Row {row_num} ({company_number}): company_number already exists in database",
        )

    raw_name = (row.get("name") or "").strip()
    if not raw_name:
        return "invalid", None, f"Row {row_num} ({company_number}): missing name"

    name_normalized = normalize_name(raw_name)
    if not name_normalized:
        return "invalid", None, f"Row {row_num} ({company_number}): blank name"

    raw_old_name = (row.get("old_name") or "").strip()
    old_name = raw_old_name if raw_old_name else None
    old_name_normalized = normalize_name(old_name)

    state = normalize_enum_value(row.get("state"))
    if state not in ALLOWED_STATES:
        return (
            "invalid",
            None,
            f"Row {row_num} ({company_number}): invalid state '{row.get('state', '')}' (normalized: '{state}')",
        )

    incorporated = parse_date_iso(row.get("incorporated"))
    if not incorporated:
        return (
            "invalid",
            None,
            f"Row {row_num} ({company_number}): invalid incorporation date '{row.get('incorporated', '')}'",
        )

    status = normalize_enum_value(row.get("status"))
    if status not in ALLOWED_STATUSES:
        return (
            "invalid",
            None,
            f"Row {row_num} ({company_number}): invalid status '{row.get('status', '')}' (normalized: '{status}')",
        )

    paid_up_capital = parse_capital(row.get("paid_up_capital_inr"))
    if paid_up_capital is None:
        return (
            "invalid",
            None,
            f"Row {row_num} ({company_number}): invalid paid_up_capital_inr '{row.get('paid_up_capital_inr', '')}'",
        )

    seen_company_numbers.add(company_number)
    record = (
        company_number,
        raw_name,
        name_normalized,
        old_name,
        old_name_normalized,
        state,
        incorporated,
        status,
        paid_up_capital,
    )
    return "valid", record, None


def ingest_csv(csv_path: Path, db_path: str | None = None) -> dict:
    """Ingest companies from csv_path into SQLite in batches."""
    if not csv_path.exists():
        raise FileNotFoundError(f"CSV file not found: {csv_path}")

    init_db(db_path=db_path)
    conn = get_db_connection(db_path=db_path)

    inserted = 0
    skipped = 0
    invalid = 0
    errors: list[str] = []
    skipped_messages: list[str] = []

    try:
        existing_rows = conn.execute("SELECT company_number FROM companies").fetchall()
        existing_company_numbers = {row["company_number"] for row in existing_rows}
        seen_company_numbers: set[str] = set()

        with csv_path.open("r", encoding="utf-8-sig", newline="") as handle:
            reader = csv.DictReader(handle)
            headers = set(reader.fieldnames or [])
            missing_headers = REQUIRED_HEADERS - headers
            if missing_headers:
                raise ValueError(
                    f"CSV is missing required headers: {', '.join(sorted(missing_headers))}"
                )

            batch: list[tuple] = []
            insert_sql = """
                INSERT INTO companies (
                    company_number,
                    name,
                    name_normalized,
                    old_name,
                    old_name_normalized,
                    state,
                    incorporated,
                    status,
                    paid_up_capital_inr
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
            """

            for row_num, row in enumerate(reader, start=2):
                outcome, record, message = validate_and_transform_row(
                    row, row_num, seen_company_numbers, existing_company_numbers
                )
                if outcome == "invalid":
                    invalid += 1
                    if message:
                        errors.append(message)
                    continue
                if outcome == "skipped":
                    skipped += 1
                    if message:
                        skipped_messages.append(message)
                    continue

                batch.append(record)
                if len(batch) >= BATCH_SIZE:
                    with conn:
                        conn.executemany(insert_sql, batch)
                    inserted += len(batch)
                    batch.clear()

            if batch:
                with conn:
                    conn.executemany(insert_sql, batch)
                inserted += len(batch)
                batch.clear()

    except sqlite3.IntegrityError as exc:
        raise RuntimeError(f"Database constraint violation during ingestion: {exc}") from exc
    finally:
        conn.close()

    return {
        "inserted": inserted,
        "skipped": skipped,
        "invalid": invalid,
        "errors": errors,
        "skipped_messages": skipped_messages,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description="Ingest companies CSV into SQLite.")
    parser.add_argument(
        "--csv",
        type=Path,
        default=PROJECT_ROOT / "companies.csv",
        help="Path to the companies CSV file (default: <repo>/companies.csv)",
    )
    parser.add_argument(
        "--db",
        type=str,
        default=Config.DATABASE_PATH,
        help="Path to the SQLite database file",
    )
    args = parser.parse_args()

    summary = ingest_csv(args.csv, db_path=args.db)
    print(f"CSV Ingestion Summary ({args.csv}):")
    print(f"  Inserted : {summary['inserted']}")
    print(f"  Skipped  : {summary['skipped']}")
    print(f"  Invalid  : {summary['invalid']}")

    if summary["skipped_messages"]:
        print("\nSkipped records:")
        for msg in summary["skipped_messages"][:25]:
            print(f"  - {msg}")
        if len(summary["skipped_messages"]) > 25:
            print(f"  ... and {len(summary['skipped_messages']) - 25} more skipped records")

    if summary["errors"]:
        print("\nInvalid records:")
        for err in summary["errors"][:25]:
            print(f"  - {err}")
        if len(summary["errors"]) > 25:
            print(f"  ... and {len(summary['errors']) - 25} more invalid records")

    return 0 if summary["invalid"] == 0 else 1


if __name__ == "__main__":
    raise SystemExit(main())
