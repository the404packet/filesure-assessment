# FileSure REST API Reference

Base URL (local development): `http://127.0.0.1:5000` (proxied via `/api` in Vite).

All endpoints return JSON. Validation errors return HTTP `400` with `{"error": "<message>"}`.

---

## 1. Health Check

### `GET /api/health`

Returns backend and SQLite database connectivity status.

**Response (`200 OK`)**
```json
{
  "status": "ok",
  "database": "connected",
  "total_companies": 600
}
```

---

## 2. Filter Options

### `GET /api/filters/options`

Returns the allowed `state` and `status` values enforced by the SQLite `CHECK` constraints.

**Response (`200 OK`)**
```json
{
  "states": [
    "Andhra Pradesh",
    "Delhi",
    "Gujarat",
    "Karnataka",
    "Kerala",
    "Maharashtra",
    "Rajasthan",
    "Tamil Nadu",
    "Telangana",
    "Uttar Pradesh",
    "West Bengal"
  ],
  "statuses": [
    "Active",
    "Amalgamated",
    "Strike Off",
    "Under Liquidation"
  ]
}
```

---

## 3. Search & Filter Companies

### `GET /api/companies`

Searches, filters, sorts, and paginates company records.

#### Query Parameters

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| `search` | `string` | `""` | Case-insensitive exact, prefix, substring, FTS5, and RapidFuzz search across CIN, company name, and previous name. |
| `state` | `string` (repeatable) | `[]` | Filter by one or more allowed states (`OR` logic). Example: `?state=Delhi&state=Gujarat`. |
| `status` | `string` (repeatable) | `[]` | Filter by one or more allowed statuses (`OR` logic). Example: `?status=Active&status=Strike+Off`. |
| `date_conditions` | JSON array string | `[]` | Array of incorporation date condition objects (`AND` logic). |
| `incorporated_before` | `YYYY-MM-DD` | — | Shorthand for a `before` date condition. |
| `incorporated_after` | `YYYY-MM-DD` | — | Shorthand for an `after` date condition. |
| `incorporated_on` | `YYYY-MM-DD` | — | Shorthand for an `on` date condition. |
| `capital_conditions` | JSON array string | `[]` | Array of paid-up capital condition objects (`AND` logic). |
| `capital_gt` | `integer` | — | Shorthand for `gt` capital condition. |
| `capital_lt` | `integer` | — | Shorthand for `lt` capital condition. |
| `capital_eq` | `integer` | — | Shorthand for `eq` capital condition. |
| `sort_by` | `string` | `"name"` | Allowed values: `name`, `incorporationDate` (`incorporated`), `paidUpCapital` (`paid_up_capital_inr`). |
| `sort_dir` | `string` | `"asc"` | Allowed values: `asc`, `desc`. |
| `page` | `integer` | `1` | 1-based page number (`>= 1`). |
| `page_size` | `integer` | `10` | Records per page (`1` to `100`). |

#### `date_conditions` Object Format
```json
[
  { "operator": "after", "date": "2010-01-01" },
  { "operator": "before", "date": "2024-01-01" },
  { "operator": "between", "date": "2015-01-01", "dateTo": "2020-12-31" }
]
```
Allowed operators: `before`, `after`, `on`, `between`. Dates must be `YYYY-MM-DD`.

#### `capital_conditions` Object Format
```json
[
  { "operator": "gt", "value": "1000000" },
  { "operator": "between", "value": "5000000", "valueTo": "25000000" }
]
```
Allowed operators: `gt`, `lt`, `eq`, `between`. Values must be valid integers.

#### Response (`200 OK`)
```json
{
  "companies": [
    {
      "id": "U63241UP2023PTC100000",
      "cin": "U63241UP2023PTC100000",
      "name": "Chandika Textiles Private Limited",
      "previousName": null,
      "state": "Uttar Pradesh",
      "incorporationDate": "2023-07-22",
      "status": "Strike Off",
      "paidUpCapital": 14200000
    }
  ],
  "pagination": {
    "page": 1,
    "pageSize": 10,
    "totalRecords": 600,
    "totalPages": 60
  }
}
```

#### Error Responses
- `400 Bad Request`: Invalid `state`, `status`, `sort_by`, `sort_dir`, `page`, `page_size`, date format, or condition operator.
- `404 Not Found`: Unknown API endpoint.
- `500 Internal Server Error`: Unexpected server error.
