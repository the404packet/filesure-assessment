import { AlertCircle, ArrowDown, ArrowUp, ArrowUpDown, Loader2 } from "lucide-react";
import { formatINR, formatDate } from "../../utils/formatters";
import EmptyState from "./EmptyState";

const SORTABLE_COLUMNS = [
  { field: "name", label: "Company Name" },
  { field: "cin", label: "CIN", sortable: false },
  { field: "state", label: "State", sortable: false },
  { field: "incorporationDate", label: "Date of Incorporation" },
  { field: "status", label: "Company Status", sortable: false },
  { field: "paidUpCapital", label: "Paid-up Capital" },
];

const STATUS_CLASS = {
  Active: "badge--active",
  Inactive: "badge--inactive",
  "Under Liquidation": "badge--warning",
  "Strike Off": "badge--danger",
  "Struck Off": "badge--danger",
  Dormant: "badge--muted",
  Amalgamated: "badge--info",
};

function SortIcon({ field, sortField, sortDirection }) {
  if (field !== sortField) return <ArrowUpDown size={13} className="sort-icon sort-icon--idle" />;
  return sortDirection === "asc" ? (
    <ArrowUp size={13} className="sort-icon" />
  ) : (
    <ArrowDown size={13} className="sort-icon" />
  );
}

export default function CompanyTable({
  companies,
  sortField,
  sortDirection,
  onSort,
  onClearAll,
  loading = false,
  error = null,
  onRetry,
}) {
  if (error) {
    return (
      <div className="empty-state error-state" role="alert">
        <AlertCircle size={32} strokeWidth={1.5} />
        <h3>Failed to load companies</h3>
        <p>{error}</p>
        {onRetry && (
          <button type="button" className="text-btn" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  }

  if (loading && companies.length === 0) {
    return (
      <div className="empty-state loading-state" role="status" aria-live="polite">
        <Loader2 size={28} strokeWidth={1.75} className="spin" />
        <h3>Loading companies…</h3>
        <p>Fetching matching records from the database.</p>
      </div>
    );
  }

  if (companies.length === 0) {
    return <EmptyState onClearAll={onClearAll} />;
  }

  return (
    <div className={`company-table-wrap ${loading ? "company-table-wrap--loading" : ""}`}>
      <table className="company-table">
        <thead>
          <tr>
            {SORTABLE_COLUMNS.map((col) => (
              <th key={col.field}>
                {col.sortable === false ? (
                  col.label
                ) : (
                  <button
                    type="button"
                    className="th-sort-btn"
                    onClick={() => onSort(col.field)}
                  >
                    {col.label}
                    <SortIcon
                      field={col.field}
                      sortField={sortField}
                      sortDirection={sortDirection}
                    />
                  </button>
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {companies.map((company) => (
            <tr key={company.id} className="company-row" tabIndex={0}>
              <td className="cell-name">
                {company.name}
                {company.previousName && (
                  <div className="cell-name__previous">
                    Formerly {company.previousName}
                  </div>
                )}
              </td>
              <td className="cell-cin">{company.cin}</td>
              <td>{company.state}</td>
              <td>{formatDate(company.incorporationDate)}</td>
              <td>
                <span className={`badge ${STATUS_CLASS[company.status] || ""}`}>
                  {company.status}
                </span>
              </td>
              <td className="cell-capital">{formatINR(company.paidUpCapital)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
