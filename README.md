# FileSure

FileSure is a lightweight company-search and discovery application for exploring registered Indian companies by company name, CIN (Corporate Identification Number), previous company name, state, company status, incorporation date, and paid-up capital.

## Features

- **Typo-Tolerant Search**: Combines exact CIN matching, substring matching, SQLite FTS5 full-text search, and RapidFuzz fuzzy matching across current and previous company names (handling missing, extra, substituted, and transposed characters).
- **Relevance Ranking**: Prioritizes exact CIN matches, exact name matches, prefix matches, substring matches, FTS5 matches, and fuzzy matches by similarity score.
- **Multi-Faceted Filtering**:
  - **State**: Multi-select dropdown with `OR` logic across selected states.
  - **Company Status**: Multi-select dropdown with `OR` logic across selected statuses (`Active`, `Amalgamated`, `Strike Off`, `Under Liquidation`).
  - **Incorporation Date**: Multiple `AND`-ed conditions (`Before`, `After`, `On`, `Between`).
  - **Paid-up Capital (INR)**: Multiple `AND`-ed conditions (`Greater than`, `Less than`, `Equal to`, `Between`).
- **Active Filter Chips & Clear All**: Interactive filter chips for individual or bulk filter removal.
- **Sorting & Pagination**: Server-side sorting by Company Name, Date of Incorporation, and Paid-up Capital, with configurable page sizes (`10`, `25`, `50`).
- **Database-Enforced Integrity**: SQLite `CHECK` constraints enforce allowed state and status values directly at the database layer.

## Tech Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 19, Vite, Lucide React |
| **Backend** | Python 3.12, Flask, Flask-CORS, python-dotenv |
| **Database** | SQLite (`sqlite3`), SQLite FTS5 |
| **Fuzzy Search** | RapidFuzz (Damerau-Levenshtein & token ratios) |
| **Linting / Testing** | Oxlint, Python `unittest` |

## Project Structure

```text
filesure/
├── backend/
│   ├── app.py                     # Flask application factory & entrypoint
│   ├── config.py                  # Environment config & allowed enum constants
│   ├── requirements.txt           # Python dependencies
│   ├── .env                       # Local backend environment variables
│   ├── database/
│   │   ├── connection.py          # sqlite3 connection & FTS5 initialization
│   │   ├── schema.sql             # companies table, indexes, FTS5 & triggers
│   │   └── company.db             # SQLite database (gitignored)
│   ├── routes/
│   │   ├── companies.py           # /api/health and /api/companies
│   │   └── filters.py             # /api/filters/options
│   ├── scripts/
│   │   └── ingest_csv.py          # Standalone CSV ingestion & validation CLI
│   ├── services/
│   │   ├── company_service.py     # Filter, sort, pagination & SQL builder
│   │   └── search_service.py      # FTS5 + RapidFuzz candidate search & ranking
│   └── tests/
│       └── test_api.py            # Backend unit & integration tests
├── docs/
│   ├── architecture.md            # Detailed system, DB & search architecture
│   ├── api.md                     # REST API reference
│   └── data-ingestion.md          # CSV ingestion & normalization guide
├── src/                           # React frontend source
├── companies.csv                  # Source dataset (600 company records)
├── package.json
└── vite.config.js                 # Vite config with /api dev proxy
```

## Quick Start

### 1. Install Dependencies

Backend:
```bash
pip install -r backend/requirements.txt
```

Frontend:
```bash
npm install
```

### 2. Ingest the CSV Dataset

```bash
python backend/scripts/ingest_csv.py
```

### 3. Run the Application

Start the Flask API server (default `http://127.0.0.1:5000`):
```bash
python backend/app.py
```

In a separate terminal, start the Vite development server (default `http://localhost:5173`):
```bash
npm run dev
```

Vite proxies `/api/*` requests to `http://127.0.0.1:5000`.

### 4. Run Tests & Checks

Backend tests:
```bash
python -m unittest discover -s backend/tests -v
```

Frontend lint & build:
```bash
npm run lint
npm run build
```

## Documentation

- [Architecture Guide](docs/architecture.md)
- [REST API Reference](docs/api.md)
- [CSV Data Ingestion Guide](docs/data-ingestion.md)
