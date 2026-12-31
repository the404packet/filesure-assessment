import { X } from "lucide-react";
import { DATE_OPERATORS, CAPITAL_OPERATORS } from "../../data/filters";
import { formatINR, formatDateShort } from "../../utils/formatters";

function dateLabel(condition) {
  const opLabel = DATE_OPERATORS.find((o) => o.value === condition.operator)?.label;
  if (condition.operator === "between") {
    if (!condition.date || !condition.dateTo) return null;
    return `Incorporated: ${formatDateShort(condition.date)} – ${formatDateShort(condition.dateTo)}`;
  }
  if (!condition.date) return null;
  return `Incorporated ${opLabel?.toLowerCase()}: ${formatDateShort(condition.date)}`;
}

function capitalLabel(condition) {
  const opLabel = CAPITAL_OPERATORS.find((o) => o.value === condition.operator)?.label;
  if (condition.operator === "between") {
    if (condition.value === "" || condition.valueTo === "") return null;
    return `Capital: ${formatINR(Number(condition.value))} – ${formatINR(Number(condition.valueTo))}`;
  }
  if (condition.value === "" || condition.value == null) return null;
  return `Capital ${opLabel?.toLowerCase()}: ${formatINR(Number(condition.value))}`;
}

export default function ActiveFilters({
  filters,
  onRemoveState,
  onRemoveStatus,
  onRemoveDateCondition,
  onRemoveCapitalCondition,
  onClearSearch,
  onClearAll,
  activeFilterCount,
}) {
  if (activeFilterCount === 0) return null;

  return (
    <div className="active-filters">
      <div className="active-filters__chips">
        {filters.search.trim() && (
          <span className="chip chip--active">
            Search: “{filters.search.trim()}”
            <button type="button" className="chip__remove" onClick={onClearSearch} aria-label="Clear search">
              <X size={12} />
            </button>
          </span>
        )}

        {filters.states.map((state) => (
          <span key={`state-${state}`} className="chip chip--active">
            State: {state}
            <button
              type="button"
              className="chip__remove"
              onClick={() => onRemoveState(state)}
              aria-label={`Remove state ${state}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}

        {filters.statuses.map((status) => (
          <span key={`status-${status}`} className="chip chip--active">
            Status: {status}
            <button
              type="button"
              className="chip__remove"
              onClick={() => onRemoveStatus(status)}
              aria-label={`Remove status ${status}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}

        {filters.dateConditions.map((condition) => {
          const label = dateLabel(condition);
          if (!label) return null;
          return (
            <span key={condition.id} className="chip chip--active">
              {label}
              <button
                type="button"
                className="chip__remove"
                onClick={() => onRemoveDateCondition(condition.id)}
                aria-label="Remove date filter"
              >
                <X size={12} />
              </button>
            </span>
          );
        })}

        {filters.capitalConditions.map((condition) => {
          const label = capitalLabel(condition);
          if (!label) return null;
          return (
            <span key={condition.id} className="chip chip--active">
              {label}
              <button
                type="button"
                className="chip__remove"
                onClick={() => onRemoveCapitalCondition(condition.id)}
                aria-label="Remove capital filter"
              >
                <X size={12} />
              </button>
            </span>
          );
        })}
      </div>

      <button type="button" className="clear-all-btn" onClick={onClearAll}>
        Clear all
      </button>
    </div>
  );
}
