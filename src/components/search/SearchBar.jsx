import { useEffect, useRef } from "react";
import { Search } from "lucide-react";

function isTypingInField(target) {
  const tag = target.tagName;
  return (
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT" ||
    target.isContentEditable
  );
}

export default function SearchBar({ value, onChange }) {
  const inputRef = useRef(null);

  // "/" focuses the search box, unless the person is already typing somewhere.
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key !== "/" || e.metaKey || e.ctrlKey || e.altKey) return;
      if (isTypingInField(e.target)) return;
      e.preventDefault();
      inputRef.current?.focus();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div className="search-bar">
      <Search size={18} className="search-bar__icon" />
      <input
        ref={inputRef}
        type="text"
        className="search-bar__input"
        placeholder="Search by company name, CIN, or previous name…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label="Search companies"
      />
      {!value && <kbd className="search-bar__shortcut">/</kbd>}
    </div>
  );
}