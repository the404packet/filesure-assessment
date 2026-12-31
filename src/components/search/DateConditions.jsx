import { Plus, X } from "lucide-react";
import { DATE_OPERATORS } from "../../data/filters";

export default function DateConditions({ conditions, onAdd, onUpdate, onRemove }) {
  return (
    <div className="condition-group">
      <label className="filter-label">Incorporation Date</label>

      {conditions.map((condition) => (
        <div key={condition.id} className="condition-row">
          <select
            className="condition-row__select"
            value={condition.operator}
            onChange={(e) => onUpdate(condition.id, { operator: e.target.value })}
          >
            {DATE_OPERATORS.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>

          <div className="condition-row__inputs">
            <input
              type="date"
              value={condition.date}
              onChange={(e) => onUpdate(condition.id, { date: e.target.value })}
            />
            {condition.operator === "between" && (
              <input
                type="date"
                value={condition.dateTo}
                onChange={(e) => onUpdate(condition.id, { dateTo: e.target.value })}
              />
            )}
          </div>

          <button
            type="button"
            className="condition-row__remove"
            onClick={() => onRemove(condition.id)}
            aria-label="Remove condition"
          >
            <X size={14} />
          </button>
        </div>
      ))}

      <button type="button" className="condition-add" onClick={onAdd}>
        <Plus size={14} />
        Add condition
      </button>
    </div>
  );
}
