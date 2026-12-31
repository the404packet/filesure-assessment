# CSV Data Ingestion Guide

CSV ingestion is handled by the standalone CLI script `backend/scripts/ingest_csv.py`. Flask does **not** run ingestion automatically on startup.

## Usage

```bash
python backend/scripts/ingest_csv.py
```

Optional flags:
- `--csv <path>`: Path to the CSV file (defaults to `<repo>/companies.csv`).
- `--db <path>`: Path to the SQLite database file (defaults to `DATABASE_PATH` in `backend/config.py`).

## Expected CSV Headers

- `company_number` (required, unique)
- `name` (required)
- `old_name` (optional, nullable)
- `state` (required)
- `incorporated` (required)
- `status` (required)
- `paid_up_capital_inr` (required)

## Normalization & Validation Rules

1. **Company Names (`name`, `old_name`)**:
   - Original values are preserved (empty `old_name` is stored as `NULL`).
   - `name_normalized` and `old_name_normalized` trim whitespace, collapse internal spaces, and lowercase text.
2. **State & Status**:
   - Trimmed and normalized to Title Case (first letter of each word capitalized, remaining letters lowercased).
   - Validated against `ALLOWED_STATES` and `ALLOWED_STATUSES` before insertion, and enforced again by SQLite `CHECK` constraints.
3. **Incorporation Date (`incorporated`)**:
   - Parsed using `%Y-%m-%d`, `%d-%m-%Y`, `%d/%m/%Y`, or `%Y/%m/%d` and stored as `YYYY-MM-DD`.
4. **Paid-up Capital (`paid_up_capital_inr`)**:
   - Commas and whitespace are stripped, parsed as `INTEGER`, and rejected if negative or non-numeric.
5. **Duplicates & Batch Transactions**:
   - Duplicate `company_number` values (within the CSV or already in SQLite) are skipped and reported.
   - Valid rows are inserted in batches of 250 inside SQLite transactions.
   - `companies_fts` is automatically updated via SQLite triggers on insert.

## Output Summary

The script prints counts for **Inserted**, **Skipped**, and **Invalid** records, along with row-level reasons for skipped and invalid rows.
