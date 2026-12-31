import json
import math
import sqlite3
from datetime import datetime
from typing import Any

from config import ALLOWED_STATES, ALLOWED_STATUSES, Config
from services.search_service import search_and_rank_companies

SORT_COLUMN_MAP = {
    "name": "name_normalized",
    "incorporationDate": "incorporated",
    "incorporated": "incorporated",
    "paidUpCapital": "paid_up_capital_inr",
    "paid_up_capital_inr": "paid_up_capital_inr",
}

SORT_DIRECTION_MAP = {
    "asc": "ASC",
    "desc": "DESC",
}

DATE_OPERATORS = {"before", "after", "on", "between"}
CAPITAL_OPERATORS = {"gt", "lt", "eq", "between"}


class ValidationError(ValueError):
    """Raised when user-supplied query parameters fail validation."""


def _escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _parse_iso_date(value: Any, field_name: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise ValidationError(f"Invalid date for '{field_name}'. Expected YYYY-MM-DD.")
    cleaned = value.strip()
    try:
        return datetime.strptime(cleaned, "%Y-%m-%d").strftime("%Y-%m-%d")
    except ValueError as exc:
        raise ValidationError(
            f"Invalid date '{cleaned}' for '{field_name}'. Expected YYYY-MM-DD."
        ) from exc


def _parse_int(value: Any, field_name: str) -> int:
    if isinstance(value, bool):
        raise ValidationError(f"Invalid integer for '{field_name}'.")
    try:
        return int(str(value).strip())
    except (TypeError, ValueError) as exc:
        raise ValidationError(f"Invalid integer '{value}' for '{field_name}'.") from exc


def _parse_json_conditions(raw: str | None, param_name: str) -> list[dict[str, Any]]:
    if not raw:
        return []
    try:
        parsed = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise ValidationError(f"Invalid JSON in '{param_name}'.") from exc
    if not isinstance(parsed, list):
        raise ValidationError(f"'{param_name}' must be a JSON array.")
    return parsed


def _build_date_clauses(
    date_conditions: list[dict[str, Any]],
    where_clauses: list[str],
    sql_params: list[Any],
) -> None:
    for idx, cond in enumerate(date_conditions):
        if not isinstance(cond, dict):
            raise ValidationError(f"date_conditions[{idx}] must be an object.")
        op = cond.get("operator")
        if op not in DATE_OPERATORS:
            raise ValidationError(
                f"Invalid date operator '{op}'. Allowed: {', '.join(sorted(DATE_OPERATORS))}."
            )

        if op == "between":
            raw_from = cond.get("date")
            raw_to = cond.get("dateTo")
            if not raw_from or not raw_to:
                continue
            d_from = _parse_iso_date(raw_from, "date")
            d_to = _parse_iso_date(raw_to, "dateTo")
            if d_from > d_to:
                raise ValidationError("'date' must not be later than 'dateTo' for 'between'.")
            where_clauses.append("(c.incorporated >= ? AND c.incorporated <= ?)")
            sql_params.extend([d_from, d_to])
        else:
            raw_date = cond.get("date")
            if not raw_date:
                continue
            d_val = _parse_iso_date(raw_date, "date")
            sql_op = {"before": "<", "after": ">", "on": "="}[op]
            where_clauses.append(f"c.incorporated {sql_op} ?")
            sql_params.append(d_val)


def _build_capital_clauses(
    capital_conditions: list[dict[str, Any]],
    where_clauses: list[str],
    sql_params: list[Any],
) -> None:
    for idx, cond in enumerate(capital_conditions):
        if not isinstance(cond, dict):
            raise ValidationError(f"capital_conditions[{idx}] must be an object.")
        op = cond.get("operator")
        if op not in CAPITAL_OPERATORS:
            raise ValidationError(
                f"Invalid capital operator '{op}'. Allowed: {', '.join(sorted(CAPITAL_OPERATORS))}."
            )

        if op == "between":
            raw_from = cond.get("value")
            raw_to = cond.get("valueTo")
            if raw_from in (None, "") or raw_to in (None, ""):
                continue
            v_from = _parse_int(raw_from, "value")
            v_to = _parse_int(raw_to, "valueTo")
            if v_from > v_to:
                raise ValidationError("'value' must not be greater than 'valueTo' for 'between'.")
            where_clauses.append("(c.paid_up_capital_inr >= ? AND c.paid_up_capital_inr <= ?)")
            sql_params.extend([v_from, v_to])
        else:
            raw_val = cond.get("value")
            if raw_val in (None, ""):
                continue
            val = _parse_int(raw_val, "value")
            sql_op = {"gt": ">", "lt": "<", "eq": "="}[op]
            where_clauses.append(f"c.paid_up_capital_inr {sql_op} ?")
            sql_params.append(val)


def get_health_status(db: sqlite3.Connection) -> dict[str, Any]:
    """Return backend and database health information."""
    row = db.execute("SELECT COUNT(*) AS total FROM companies").fetchone()
    return {
        "status": "ok",
        "database": "connected",
        "total_companies": row["total"] if row else 0,
    }


def get_filter_options() -> dict[str, list[str]]:
    """Return allowed state and status values matching the SQLite CHECK constraints."""
    return {
        "states": list(ALLOWED_STATES),
        "statuses": list(ALLOWED_STATUSES),
    }


def _row_to_company_dict(row: sqlite3.Row) -> dict[str, Any]:
    return {
        "id": row["company_number"],
        "cin": row["company_number"],
        "name": row["name"],
        "previousName": row["old_name"],
        "state": row["state"],
        "incorporationDate": row["incorporated"],
        "status": row["status"],
        "paidUpCapital": row["paid_up_capital_inr"],
    }


def query_companies(db: sqlite3.Connection, args: Any) -> dict[str, Any]:
    """Filter, sort, and paginate companies inside SQLite."""
    where_clauses: list[str] = []
    sql_params: list[Any] = []

    # 1. Search (handled via combined exact + substring + FTS5 + RapidFuzz pipeline)
    search = (args.get("search") or "").strip()

    # 2. States (OR logic across selected states)
    states = args.getlist("state") if hasattr(args, "getlist") else []
    if states:
        invalid_states = [s for s in states if s not in ALLOWED_STATES]
        if invalid_states:
            raise ValidationError(f"Invalid state value(s): {', '.join(invalid_states)}")
        placeholders = ", ".join("?" for _ in states)
        where_clauses.append(f"c.state IN ({placeholders})")
        sql_params.extend(states)

    # 3. Statuses (OR logic across selected statuses)
    statuses = args.getlist("status") if hasattr(args, "getlist") else []
    if statuses:
        invalid_statuses = [s for s in statuses if s not in ALLOWED_STATUSES]
        if invalid_statuses:
            raise ValidationError(f"Invalid status value(s): {', '.join(invalid_statuses)}")
        placeholders = ", ".join("?" for _ in statuses)
        where_clauses.append(f"c.status IN ({placeholders})")
        sql_params.extend(statuses)

    # 4. Incorporation date conditions (AND logic)
    date_conditions = _parse_json_conditions(
        args.get("date_conditions") or args.get("dateConditions"),
        "date_conditions",
    )
    if args.get("incorporated_before"):
        date_conditions.append({"operator": "before", "date": args.get("incorporated_before")})
    if args.get("incorporated_after"):
        date_conditions.append({"operator": "after", "date": args.get("incorporated_after")})
    if args.get("incorporated_on"):
        date_conditions.append({"operator": "on", "date": args.get("incorporated_on")})
    _build_date_clauses(date_conditions, where_clauses, sql_params)

    # 5. Paid-up capital conditions (AND logic)
    capital_conditions = _parse_json_conditions(
        args.get("capital_conditions") or args.get("capitalConditions"),
        "capital_conditions",
    )
    if args.get("capital_gt") not in (None, ""):
        capital_conditions.append({"operator": "gt", "value": args.get("capital_gt")})
    if args.get("capital_lt") not in (None, ""):
        capital_conditions.append({"operator": "lt", "value": args.get("capital_lt")})
    if args.get("capital_eq") not in (None, ""):
        capital_conditions.append({"operator": "eq", "value": args.get("capital_eq")})
    _build_capital_clauses(capital_conditions, where_clauses, sql_params)

    # 6. Sorting
    raw_sort_field = args.get("sort_by") or args.get("sortField") or "name"
    sort_column = SORT_COLUMN_MAP.get(raw_sort_field)
    if not sort_column:
        raise ValidationError(
            f"Invalid sort_by '{raw_sort_field}'. Allowed: name, incorporationDate, paidUpCapital."
        )

    raw_sort_dir = (args.get("sort_dir") or args.get("sortDirection") or "asc").lower()
    sort_dir = SORT_DIRECTION_MAP.get(raw_sort_dir)
    if not sort_dir:
        raise ValidationError(f"Invalid sort_dir '{raw_sort_dir}'. Allowed: asc, desc.")

    # 7. Pagination
    page = _parse_int(args.get("page", 1), "page")
    if page < 1:
        raise ValidationError("'page' must be at least 1.")

    page_size = _parse_int(
        args.get("page_size") or args.get("pageSize") or Config.DEFAULT_PAGE_SIZE,
        "page_size",
    )
    if page_size < 1 or page_size > Config.MAX_PAGE_SIZE:
        raise ValidationError(
            f"'page_size' must be between 1 and {Config.MAX_PAGE_SIZE}."
        )

    if search:
        ranked_rows = search_and_rank_companies(
            db=db,
            search=search,
            where_clauses=where_clauses,
            sql_params=sql_params,
            sort_column=sort_column,
            sort_dir=sort_dir,
        )
        total_records = len(ranked_rows)
        total_pages = max(1, math.ceil(total_records / page_size))
        safe_page = min(page, total_pages)
        offset = (safe_page - 1) * page_size
        rows = ranked_rows[offset : offset + page_size]
    else:
        where_sql = f"WHERE {' AND '.join(where_clauses)}" if where_clauses else ""

        count_sql = f"SELECT COUNT(*) AS total FROM companies c {where_sql}"
        total_records = db.execute(count_sql, sql_params).fetchone()["total"]
        total_pages = max(1, math.ceil(total_records / page_size))
        safe_page = min(page, total_pages)
        offset = (safe_page - 1) * page_size

        data_sql = f"""
            SELECT
                c.company_number,
                c.name,
                c.old_name,
                c.state,
                c.incorporated,
                c.status,
                c.paid_up_capital_inr
            FROM companies c
            {where_sql}
            ORDER BY c.{sort_column} {sort_dir}, c.company_number ASC
            LIMIT ? OFFSET ?
        """
        rows = db.execute(data_sql, [*sql_params, page_size, offset]).fetchall()

    return {
        "companies": [_row_to_company_dict(row) for row in rows],
        "pagination": {
            "page": safe_page,
            "pageSize": page_size,
            "totalRecords": total_records,
            "totalPages": total_pages,
        },
    }
