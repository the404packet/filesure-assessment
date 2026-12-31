# FileSure Architecture

## 1. High-Level Overview

FileSure uses a decoupled React SPA frontend and a lightweight Flask + SQLite REST backend. All structured filtering, sorting, pagination, and full-text candidate retrieval run inside SQLite, while bounded fuzzy scoring runs in Python via RapidFuzz.

```mermaid
flowchart LR
    UI["React Frontend (Vite)"] -->|"/api/* (dev proxy)"| API["Flask Routes (routes/)"]
    API --> SVC["Company Service (services/company_service.py)"]
    SVC -->|"No search query"| SQL["SQLite Query + Pagination"]
    SVC -->|"With search query"| SEARCH["Search Service (services/search_service.py)"]
    SEARCH -->|"1. LIKE + FTS5 + Anchor SQL"| DB[("SQLite (company.db)")]
    SEARCH -->|"2. RapidFuzz Scoring & Ranking"| SVC
    SQL --> DB
```

---

## 2. Backend Architecture (`backend/`)

The backend separates HTTP handling, query/business logic, search ranking, and database access:

- **`app.py`**: Creates the Flask app via `create_app()`, configures CORS for `/api/*`, registers blueprints, attaches `close_db` to `teardown_appcontext`, and provides JSON handlers for `404` and `500`. Does **not** auto-ingest CSV data on startup.
- **`config.py`**: Loads environment variables from `backend/.env` and defines `ALLOWED_STATES` and `ALLOWED_STATUSES` matching the SQLite `CHECK` constraints.
- **`routes/`**:
  - `companies.py`: Handles `GET /api/health` and `GET /api/companies`, returning `400` JSON errors on `ValidationError`.
  - `filters.py`: Handles `GET /api/filters/options`.
- **`services/`**:
  - `company_service.py`: Validates query parameters (`state`, `status`, date/capital operators, sort fields, page bounds), builds parameterized `WHERE` clauses, and routes search queries through `search_service.py`.
  - `search_service.py`: Implements combined exact, prefix, substring, FTS5, and RapidFuzz search and relevance ranking.
- **`database/`**:
  - `connection.py`: Manages per-request `sqlite3` connections (`flask.g`) with `sqlite3.Row` and `init_db()` (including FTS5 index verification/rebuild).
  - `schema.sql`: Defines the `companies` table, indexes, `companies_fts` virtual table, and synchronization triggers.

---

## 3. Database Design

### `companies` Table
- `company_number` (`TEXT PRIMARY KEY`): 21-character CIN identifier.
- `name` (`TEXT NOT NULL`) & `name_normalized` (`TEXT NOT NULL`): Preserves original display name alongside whitespace-collapsed lowercase text for searching/sorting.
- `old_name` (`TEXT`) & `old_name_normalized` (`TEXT`): Nullable previous company name.
- `state` (`TEXT NOT NULL`): Enforced via SQLite `CHECK (state IN (...))` for the 11 supported states.
- `incorporated` (`TEXT NOT NULL`): ISO date (`YYYY-MM-DD`).
- `status` (`TEXT NOT NULL`): Enforced via SQLite `CHECK (status IN (...))` for `'Active'`, `'Amalgamated'`, `'Strike Off'`, and `'Under Liquidation'`.
- `paid_up_capital_inr` (`INTEGER NOT NULL`): Paid-up capital in INR.

### Indexes
Indexes are created on:
- `company_number`
- `name_normalized`
- `old_name_normalized`
- `state`
- `status`
- `incorporated`
- `paid_up_capital_inr`

### Full-Text Search (`companies_fts`)
- External-content FTS5 virtual table (`content='companies'`, `content_rowid='rowid'`, `tokenize='unicode61'`) indexing `company_number`, `name_normalized`, and `old_name_normalized`.
- Kept synchronized automatically via `AFTER INSERT`, `AFTER DELETE`, and `AFTER UPDATE` triggers (`companies_ai`, `companies_ad`, `companies_au`).

---

## 4. Combined Search & Ranking Pipeline

When `search` is provided to `GET /api/companies`:

1. **Bounded Candidate Retrieval (SQLite)**:
   All active structured filters (`state`, `status`, `date_conditions`, `capital_conditions`) are applied in SQLite *before* candidate retrieval:
   - **Direct `LIKE` query**: Finds exact CIN, exact name, prefix, and substring matches.
   - **FTS5 `MATCH` query**: Tokenizes the query into alphanumeric tokens (`token*`) ordered by `bm25(companies_fts)` (`LIMIT 200`).
   - **Anchor `LIKE` query**: Extracts short prefix, suffix, and interior character anchors from query tokens (`LIMIT 300`) so typos (missing, extra, substituted, or transposed characters) are retrieved without scanning the entire database with RapidFuzz.

2. **Fuzzy Scoring (RapidFuzz)**:
   - Uses `rapidfuzz.fuzz.ratio` and `rapidfuzz.distance.DamerauLevenshtein.normalized_similarity` across current and previous company-name tokens (and `fuzz.token_set_ratio` for multi-token queries).
   - Filters out weak/unrelated matches using minimum score thresholds (`>= 80.0` for `len <= 3`, `>= 74.0` for `len >= 4`).

3. **6-Tier Relevance Ranking**:
   1. Exact CIN match
   2. Exact company-name match
   3. Company-name prefix match
   4. Substring match (`name`, `old_name`, or `company_number`)
   5. FTS5 match
   6. Fuzzy match (ordered by similarity score descending)

   Default sorting (`sort_by=name`, `sort_dir=asc`) preserves this relevance order; explicit column/direction sorting sorts matched results by the requested field.

---

## 5. Filtering Logic

| Category | Intra-Category Logic | Inter-Category Logic |
| --- | --- | --- |
| **States** | `OR` (`state IN (...)`) | `AND` |
| **Statuses** | `OR` (`status IN (...)`) | `AND` |
| **Date Conditions** | `AND` | `AND` |
| **Capital Conditions** | `AND` | `AND` |
| **Search** | Combined match tiers | `AND` |

---

## 6. Frontend Architecture (`src/`)

- **`src/hooks/useCompanyFilters.js`**: Central state and data-fetching hook. Loads `/api/filters/options` on mount, debounces search input (250ms), cancels stale requests with `AbortController`, and syncs filters, sorting, and pagination with `GET /api/companies`.
- **`src/components/search/`**: `SearchBar`, `FilterSidebar`, `MultiSelectDropdown`, `DateConditions`, `CapitalConditions`, and `ActiveFilters`.
- **`src/components/companies/`**: `ResultsToolbar`, `CompanyTable` (including loading and error/retry states), `Pagination`, and `EmptyState`.
