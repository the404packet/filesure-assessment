import { SearchX } from "lucide-react";

export default function EmptyState({ onClearAll }) {
  return (
    <div className="empty-state">
      <SearchX size={32} strokeWidth={1.5} />
      <h3>No companies match your filters</h3>
      <p>Try adjusting or clearing some filters to broaden your search.</p>
      <button type="button" className="text-btn" onClick={onClearAll}>
        Clear all filters
      </button>
    </div>
  );
}
