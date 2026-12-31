import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, Search, X } from "lucide-react";

export default function MultiSelectDropdown({
  label,
  options,
  selected,
  onToggle,
  onRemove,
  placeholder = "Search…",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(e) {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.toLowerCase().includes(q));
  }, [options, query]);

  return (
    <div className="multiselect" ref={containerRef}>
      <label className="filter-label">{label}</label>
      <button
        type="button"
        className="multiselect__trigger"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
      >
        <span>
          {selected.length === 0
            ? `Select ${label.toLowerCase()}`
            : `${selected.length} selected`}
        </span>
        <ChevronDown size={16} />
      </button>

      {open && (
        <div className="multiselect__panel">
          <div className="multiselect__search">
            <Search size={14} />
            <input
              type="text"
              placeholder={placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
          </div>
          <div className="multiselect__options">
            {filteredOptions.length === 0 ? (
              <div className="multiselect__empty">No matches</div>
            ) : (
              filteredOptions.map((opt) => (
                <label key={opt} className="multiselect__option">
                  <input
                    type="checkbox"
                    checked={selected.includes(opt)}
                    onChange={() => onToggle(opt)}
                  />
                  <span>{opt}</span>
                </label>
              ))
            )}
          </div>
        </div>
      )}

      {selected.length > 0 && (
        <div className="chip-row">
          {selected.map((item) => (
            <span key={item} className="chip">
              {item}
              <button
                type="button"
                className="chip__remove"
                onClick={() => onRemove(item)}
                aria-label={`Remove ${item}`}
              >
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
