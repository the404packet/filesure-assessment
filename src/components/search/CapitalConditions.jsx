import { Plus, X } from "lucide-react";
import { CAPITAL_OPERATORS } from "../../data/filters";

export default function CapitalConditions({ conditions, onAdd, onUpdate, onRemove }) {
  return (
    <div className="condition-group">
      <label className="filter-label">Paid-up Capital (INR)</label>

      {conditions.map((condition) => (
        <div key={condition.id} className="condition-row">
          <select
            className="condition-row__select"
            value={condition.operator}
            onChange={(e) => onUpdate(condition.id, { operator: e.target.value })}
          >
            {CAPITAL_OPERATORS.map((op) => (
              <option key={op.value} value={op.value}>
                {op.label}
              </option>
            ))}
          </select>

          <div className="condition-row__inputs">
            <input
              type="number"
              placeholder="Amount"
              value={condition.value}
              onChange={(e) => onUpdate(condition.id, { value: e.target.value })}
            />
            {condition.operator === "between" && (
              <input
                type="number"
                placeholder="Max amount"
                value={condition.valueTo}
                onChange={(e) => onUpdate(condition.id, { valueTo: e.target.value })}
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
