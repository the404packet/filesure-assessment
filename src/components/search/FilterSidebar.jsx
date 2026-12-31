import { X } from "lucide-react";
import MultiSelectDropdown from "./MultiSelectDropdown";
import DateConditions from "./DateConditions";
import CapitalConditions from "./CapitalConditions";
import { INDIAN_STATES, COMPANY_STATUSES } from "../../data/filters";

export default function FilterSidebar({
  filters,
  stateOptions = INDIAN_STATES,
  statusOptions = COMPANY_STATUSES,
  activeFilterCount,
  toggleState,
  removeState,
  toggleStatus,
  removeStatus,
  addDateCondition,
  updateDateCondition,
  removeDateCondition,
  addCapitalCondition,
  updateCapitalCondition,
  removeCapitalCondition,
  clearAllFilters,
  isOpen,
  onClose,
}) {
  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <aside className={`filter-sidebar ${isOpen ? "filter-sidebar--open" : ""}`}>
        <div className="filter-sidebar__header">
          <h2>
            Filters
            {activeFilterCount > 0 && (
              <span className="filter-count-badge">{activeFilterCount}</span>
            )}
          </h2>
          <div className="filter-sidebar__header-actions">
            {activeFilterCount > 0 && (
              <button type="button" className="text-btn" onClick={clearAllFilters}>
                Clear all
              </button>
            )}
            <button
              type="button"
              className="filter-sidebar__close"
              onClick={onClose}
              aria-label="Close filters"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="filter-sidebar__body">
          <MultiSelectDropdown
            label="State"
            options={stateOptions}
            selected={filters.states}
            onToggle={toggleState}
            onRemove={removeState}
            placeholder="Search states…"
          />

          <MultiSelectDropdown
            label="Company Status"
            options={statusOptions}
            selected={filters.statuses}
            onToggle={toggleStatus}
            onRemove={removeStatus}
            placeholder="Search statuses…"
          />

          <DateConditions
            conditions={filters.dateConditions}
            onAdd={addDateCondition}
            onUpdate={updateDateCondition}
            onRemove={removeDateCondition}
          />

          <CapitalConditions
            conditions={filters.capitalConditions}
            onAdd={addCapitalCondition}
            onUpdate={updateCapitalCondition}
            onRemove={removeCapitalCondition}
          />
        </div>
      </aside>
    </>
  );
}
