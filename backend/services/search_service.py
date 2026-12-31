import re
import sqlite3
from typing import Any

from rapidfuzz import fuzz
from rapidfuzz.distance import DamerauLevenshtein

MAX_FTS_CANDIDATES = 200
MAX_FUZZY_CANDIDATES = 300
MIN_FUZZY_SCORE_SHORT = 80.0  # len <= 3
MIN_FUZZY_SCORE_DEFAULT = 74.0  # len >= 4

_TOKEN_RE = re.compile(r"[a-z0-9]+")


def normalize_query(search: str) -> str:
    """Normalize search input by trimming, collapsing whitespace, and lowercasing."""
    return " ".join(search.strip().lower().split())


def extract_tokens(text: str | None) -> list[str]:
    """Extract alphanumeric lowercase tokens safe for FTS5 and word-level scoring."""
    if not text:
        return []
    return _TOKEN_RE.findall(text.lower())


def _escape_like(value: str) -> str:
    return value.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _build_anchor_patterns(tokens: list[str]) -> list[str]:
    """Build bounded substring anchors from query tokens for SQLite candidate retrieval."""
    anchors: list[str] = []
    seen: set[str] = set()

    for tok in tokens:
        if len(tok) < 3:
            continue
        candidates = [tok[:2], tok[-3:] if len(tok) > 3 else tok[-2:]]
        if len(tok) >= 4:
            candidates.append(tok[1:3])
        if len(tok) >= 5:
            candidates.append(tok[2:4])
        for anchor in candidates:
            if anchor not in seen:
                seen.add(anchor)
                anchors.append(anchor)
                if len(anchors) >= 6:
                    return anchors
    return anchors


def _word_similarity(q_tok: str, word: str) -> float:
    """Compute similarity (0-100) supporting missing, extra, substituted, and transposed chars."""
    if abs(len(word) - len(q_tok)) > max(3, len(q_tok) // 2):
        return 0.0
    ratio_score = fuzz.ratio(q_tok, word)
    dl_score = DamerauLevenshtein.normalized_similarity(q_tok, word) * 100.0
    return max(ratio_score, dl_score)


def _score_target_text(q_norm: str, q_tokens: list[str], target: str | None) -> float:
    """Score a single normalized name/old_name field against the query."""
    if not target:
        return 0.0
    target_tokens = extract_tokens(target)
    if not target_tokens:
        return 0.0

    if len(q_tokens) <= 1:
        q_tok = q_tokens[0] if q_tokens else q_norm
        return max(_word_similarity(q_tok, word) for word in target_tokens)

    # Multi-token query: average best per-token similarity, blended with token_set_ratio
    per_token_best = [
        max(_word_similarity(qt, wt) for wt in target_tokens) for qt in q_tokens
    ]
    if min(per_token_best) < 60.0:
        return 0.0
    avg_token_score = sum(per_token_best) / len(per_token_best)
    set_score = fuzz.token_set_ratio(q_norm, target)
    return max(avg_token_score, (avg_token_score * 0.6 + set_score * 0.4))


def compute_fuzzy_score(
    q_norm: str,
    q_tokens: list[str],
    name_normalized: str,
    old_name_normalized: str | None,
) -> float:
    """Return best fuzzy similarity score across current and previous company names."""
    name_score = _score_target_text(q_norm, q_tokens, name_normalized)
    old_score = _score_target_text(q_norm, q_tokens, old_name_normalized)
    return max(name_score, old_score)


def _fetch_candidates(
    db: sqlite3.Connection,
    q_norm: str,
    q_tokens: list[str],
    where_clauses: list[str],
    sql_params: list[Any],
) -> tuple[dict[str, sqlite3.Row], set[str]]:
    """
    Retrieve a bounded candidate set from SQLite combining:
    1. Exact / prefix / substring SQL LIKE matches
    2. FTS5 full-text matches
    3. Anchor-based fuzzy candidates
    All constrained by the active structured filters (where_clauses).
    """
    candidates: dict[str, sqlite3.Row] = {}
    fts_matched_cins: set[str] = set()

    base_filter = " AND ".join(where_clauses) if where_clauses else "1=1"
    select_cols = """
        c.company_number,
        c.name,
        c.name_normalized,
        c.old_name,
        c.old_name_normalized,
        c.state,
        c.incorporated,
        c.status,
        c.paid_up_capital_inr
    """

    # 1. Direct exact / prefix / substring matches
    pattern = f"%{_escape_like(q_norm)}%"
    direct_sql = f"""
        SELECT {select_cols}
        FROM companies c
        WHERE ({base_filter})
          AND (
              LOWER(c.company_number) LIKE ? ESCAPE '\\'
              OR c.name_normalized LIKE ? ESCAPE '\\'
              OR c.old_name_normalized LIKE ? ESCAPE '\\'
          )
    """
    for row in db.execute(direct_sql, [*sql_params, pattern, pattern, pattern]).fetchall():
        candidates[row["company_number"]] = row

    # 2. FTS5 full-text search matches
    if q_tokens:
        fts_query = " OR ".join(f"{tok}*" for tok in q_tokens)
        fts_sql = f"""
            SELECT {select_cols}
            FROM companies_fts
            JOIN companies c ON c.rowid = companies_fts.rowid
            WHERE companies_fts MATCH ?
              AND ({base_filter})
            ORDER BY bm25(companies_fts)
            LIMIT ?
        """
        for row in db.execute(fts_sql, [fts_query, *sql_params, MAX_FTS_CANDIDATES]).fetchall():
            cin = row["company_number"]
            fts_matched_cins.add(cin)
            if cin not in candidates:
                candidates[cin] = row

    # 3. Bounded anchor-based candidates for typo-tolerant RapidFuzz matching
    anchors = _build_anchor_patterns(q_tokens)
    if anchors:
        anchor_clauses: list[str] = []
        anchor_params: list[str] = []
        for anchor in anchors:
            pat = f"%{_escape_like(anchor)}%"
            anchor_clauses.append(
                "(c.name_normalized LIKE ? ESCAPE '\\' OR c.old_name_normalized LIKE ? ESCAPE '\\')"
            )
            anchor_params.extend([pat, pat])

        fuzzy_sql = f"""
            SELECT {select_cols}
            FROM companies c
            WHERE ({base_filter})
              AND ({' OR '.join(anchor_clauses)})
            LIMIT ?
        """
        for row in db.execute(
            fuzzy_sql, [*sql_params, *anchor_params, MAX_FUZZY_CANDIDATES]
        ).fetchall():
            cin = row["company_number"]
            if cin not in candidates:
                candidates[cin] = row

    return candidates, fts_matched_cins


def search_and_rank_companies(
    db: sqlite3.Connection,
    search: str,
    where_clauses: list[str],
    sql_params: list[Any],
    sort_column: str,
    sort_dir: str,
) -> list[sqlite3.Row]:
    """
    Execute combined exact, prefix, substring, FTS5, and RapidFuzz search,
    returning ranked matching rows.
    """
    q_norm = normalize_query(search)
    q_tokens = extract_tokens(q_norm)
    candidates, fts_matched_cins = _fetch_candidates(
        db, q_norm, q_tokens, where_clauses, sql_params
    )

    min_fuzzy = MIN_FUZZY_SCORE_SHORT if len(q_norm) <= 3 else MIN_FUZZY_SCORE_DEFAULT
    scored: list[tuple[int, float, sqlite3.Row]] = []

    for cin, row in candidates.items():
        cin_lower = cin.lower()
        name_norm = row["name_normalized"]
        old_norm = row["old_name_normalized"] or ""

        if cin_lower == q_norm:
            scored.append((1, 100.0, row))
        elif name_norm == q_norm:
            scored.append((2, 100.0, row))
        elif name_norm.startswith(q_norm):
            scored.append((3, 100.0, row))
        elif q_norm in name_norm or q_norm in old_norm or q_norm in cin_lower:
            scored.append((4, 100.0, row))
        elif cin in fts_matched_cins:
            scored.append((5, 95.0, row))
        else:
            fuzzy_score = compute_fuzzy_score(q_norm, q_tokens, name_norm, old_norm)
            if fuzzy_score >= min_fuzzy:
                scored.append((6, fuzzy_score, row))

    # Default sort (name ASC) uses relevance ranking:
    # 1. Exact CIN -> 2. Exact name -> 3. Prefix -> 4. Substring -> 5. FTS5 -> 6. Fuzzy score
    if sort_column == "name_normalized" and sort_dir == "ASC":
        scored.sort(
            key=lambda item: (
                item[0],
                -item[1],
                item[2]["name_normalized"],
                item[2]["company_number"],
            )
        )
    else:
        reverse = sort_dir == "DESC"
        scored.sort(
            key=lambda item: (
                item[2][sort_column],
                item[2]["company_number"],
            ),
            reverse=reverse,
        )

    return [item[2] for item in scored]
