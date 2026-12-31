import { useState, useCallback, useEffect, useMemo } from "react";
import { INDIAN_STATES, COMPANY_STATUSES } from "../data/filters";
import { createEmptyFilters, countActiveFilters } from "../utils/filterCompanies";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

let conditionIdSeq = 1;
function nextConditionId() {
  return `cond-${conditionIdSeq++}`;
}

function isCompleteDateCondition(c) {
  if (c.operator === "between") {
    return Boolean(c.date && c.dateTo);
  }
  return Boolean(c.date);
}

function isCompleteCapitalCondition(c) {
  if (c.operator === "between") {
    return c.value !== "" && c.value != null && c.valueTo !== "" && c.valueTo != null;
  }
  return c.value !== "" && c.value != null;
}

export function useCompanyFilters() {
  const [filters, setFilters] = useState(createEmptyFilters);
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [stateOptions, setStateOptions] = useState(INDIAN_STATES);
  const [statusOptions, setStatusOptions] = useState(COMPANY_STATUSES);

  const [results, setResults] = useState([]);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reloadTick, setReloadTick] = useState(0);

  const resetToFirstPage = useCallback(() => setPage(1), []);

  // Debounce search text to avoid firing an API call on every keystroke
  useEffect(() => {
    const trimmed = filters.search.trim();
    if (!trimmed) {
      setDebouncedSearch("");
      return undefined;
    }
    const timer = setTimeout(() => {
      setDebouncedSearch(trimmed);
    }, 250);
    return () => clearTimeout(timer);
  }, [filters.search]);

  // Fetch allowed state & status options from backend
  useEffect(() => {
    const controller = new AbortController();
    fetch(`${API_BASE}/api/filters/options`, { signal: controller.signal })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error("Failed to load filter options"))))
      .then((data) => {
        if (Array.isArray(data.states) && data.states.length > 0) {
          setStateOptions(data.states);
        }
        if (Array.isArray(data.statuses) && data.statuses.length > 0) {
          setStatusOptions(data.statuses);
        }
      })
      .catch((err) => {
        if (err.name !== "AbortError") {
          // Fallback defaults from filters.js remain active
        }
      });
    return () => controller.abort();
  }, []);

  // --- search ---
  const setSearch = useCallback(
    (value) => {
      setFilters((f) => ({ ...f, search: value }));
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  // --- states ---
  const toggleState = useCallback(
    (state) => {
      setFilters((f) => {
        const exists = f.states.includes(state);
        return {
          ...f,
          states: exists ? f.states.filter((s) => s !== state) : [...f.states, state],
        };
      });
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  const removeState = useCallback(
    (state) => {
      setFilters((f) => ({ ...f, states: f.states.filter((s) => s !== state) }));
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  // --- statuses ---
  const toggleStatus = useCallback(
    (status) => {
      setFilters((f) => {
        const exists = f.statuses.includes(status);
        return {
          ...f,
          statuses: exists
            ? f.statuses.filter((s) => s !== status)
            : [...f.statuses, status],
        };
      });
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  const removeStatus = useCallback(
    (status) => {
      setFilters((f) => ({ ...f, statuses: f.statuses.filter((s) => s !== status) }));
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  // --- date conditions ---
  const addDateCondition = useCallback(() => {
    setFilters((f) => ({
      ...f,
      dateConditions: [
        ...f.dateConditions,
        { id: nextConditionId(), operator: "after", date: "", dateTo: "" },
      ],
    }));
  }, []);

  const updateDateCondition = useCallback(
    (id, patch) => {
      setFilters((f) => ({
        ...f,
        dateConditions: f.dateConditions.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      }));
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  const removeDateCondition = useCallback(
    (id) => {
      setFilters((f) => ({
        ...f,
        dateConditions: f.dateConditions.filter((c) => c.id !== id),
      }));
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  // --- capital conditions ---
  const addCapitalCondition = useCallback(() => {
    setFilters((f) => ({
      ...f,
      capitalConditions: [
        ...f.capitalConditions,
        { id: nextConditionId(), operator: "gt", value: "", valueTo: "" },
      ],
    }));
  }, []);

  const updateCapitalCondition = useCallback(
    (id, patch) => {
      setFilters((f) => ({
        ...f,
        capitalConditions: f.capitalConditions.map((c) =>
          c.id === id ? { ...c, ...patch } : c
        ),
      }));
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  const removeCapitalCondition = useCallback(
    (id) => {
      setFilters((f) => ({
        ...f,
        capitalConditions: f.capitalConditions.filter((c) => c.id !== id),
      }));
      resetToFirstPage();
    },
    [resetToFirstPage]
  );

  // --- clear all ---
  const clearAllFilters = useCallback(() => {
    setFilters(createEmptyFilters());
    setDebouncedSearch("");
    resetToFirstPage();
  }, [resetToFirstPage]);

  // --- sorting ---
  const handleSort = useCallback((field) => {
    setSortField((prevField) => {
      setSortDirection((prevDirection) =>
        prevField === field ? (prevDirection === "asc" ? "desc" : "asc") : "asc"
      );
      return field;
    });
    setPage(1);
  }, []);

  // --- pagination ---
  const changePage = useCallback((p) => setPage(p), []);
  const changePageSize = useCallback((size) => {
    setPageSize(size);
    setPage(1);
  }, []);

  const retry = useCallback(() => setReloadTick((t) => t + 1), []);

  const activeDateConditions = useMemo(
    () => filters.dateConditions.filter(isCompleteDateCondition),
    [filters.dateConditions]
  );

  const activeCapitalConditions = useMemo(
    () => filters.capitalConditions.filter(isCompleteCapitalCondition),
    [filters.capitalConditions]
  );

  // Fetch filtered, sorted, paginated companies from Flask + SQLite
  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams();

    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }
    filters.states.forEach((s) => params.append("state", s));
    filters.statuses.forEach((s) => params.append("status", s));

    if (activeDateConditions.length > 0) {
      params.set(
        "date_conditions",
        JSON.stringify(
          activeDateConditions.map(({ operator, date, dateTo }) => ({
            operator,
            date,
            dateTo,
          }))
        )
      );
    }

    if (activeCapitalConditions.length > 0) {
      params.set(
        "capital_conditions",
        JSON.stringify(
          activeCapitalConditions.map(({ operator, value, valueTo }) => ({
            operator,
            value,
            valueTo,
          }))
        )
      );
    }

    params.set("sort_by", sortField);
    params.set("sort_dir", sortDirection);
    params.set("page", String(page));
    params.set("page_size", String(pageSize));

    setLoading(true);
    setError(null);

    fetch(`${API_BASE}/api/companies?${params.toString()}`, {
      signal: controller.signal,
    })
      .then(async (res) => {
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(data.error || `Request failed (${res.status})`);
        }
        return data;
      })
      .then((data) => {
        setResults(data.companies || []);
        const pagination = data.pagination || {};
        setTotalRecords(pagination.totalRecords ?? 0);
        setTotalPages(pagination.totalPages ?? 1);
        if (pagination.page && pagination.page !== page) {
          setPage(pagination.page);
        }
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === "AbortError") return;
        setError(err.message || "Unable to fetch companies from the server.");
        setLoading(false);
      });

    return () => controller.abort();
  }, [
    debouncedSearch,
    filters.states,
    filters.statuses,
    activeDateConditions,
    activeCapitalConditions,
    sortField,
    sortDirection,
    page,
    pageSize,
    reloadTick,
  ]);

  const activeFilterCount = useMemo(() => countActiveFilters(filters), [filters]);

  return {
    filters,
    stateOptions,
    statusOptions,
    setSearch,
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
    sortField,
    sortDirection,
    handleSort,
    page,
    pageSize,
    changePage,
    changePageSize,
    totalRecords,
    totalPages,
    results,
    loading,
    error,
    retry,
    activeFilterCount,
  };
}
