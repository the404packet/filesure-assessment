import { useState } from "react";
import { SlidersHorizontal } from "lucide-react";
import Navbar from "./components/layout/Navbar";
import SearchBar from "./components/search/SearchBar";
import FilterSidebar from "./components/search/FilterSidebar";
import ActiveFilters from "./components/search/ActiveFilters";
import CompanyTable from "./components/companies/CompanyTable";
import ResultsToolbar from "./components/companies/ResultsToolbar";
import { useCompanyFilters } from "./hooks/useCompanyFilters";
import { useTheme } from "./hooks/useTheme";

export default function App() {
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();

  const {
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
  } = useCompanyFilters();

  return (
    <div className="app">
      <Navbar theme={theme} onToggleTheme={toggleTheme} />

      <main className="app__main">
        <div className="app__intro app__intro--centered">
          <h1>Company Search</h1>
          <p>Search and explore registered Indian companies</p>
          <SearchBar value={filters.search} onChange={setSearch} />
        </div>

        <button
          type="button"
          className="mobile-filters-btn"
          onClick={() => setMobileFiltersOpen(true)}
        >
          <SlidersHorizontal size={16} />
          Filters
          {activeFilterCount > 0 && (
            <span className="filter-count-badge">{activeFilterCount}</span>
          )}
        </button>

        <ActiveFilters
          filters={filters}
          activeFilterCount={activeFilterCount}
          onRemoveState={removeState}
          onRemoveStatus={removeStatus}
          onRemoveDateCondition={removeDateCondition}
          onRemoveCapitalCondition={removeCapitalCondition}
          onClearSearch={() => setSearch("")}
          onClearAll={clearAllFilters}
        />

        <div className="app__layout">
          <FilterSidebar
            filters={filters}
            stateOptions={stateOptions}
            statusOptions={statusOptions}
            activeFilterCount={activeFilterCount}
            toggleState={toggleState}
            removeState={removeState}
            toggleStatus={toggleStatus}
            removeStatus={removeStatus}
            addDateCondition={addDateCondition}
            updateDateCondition={updateDateCondition}
            removeDateCondition={removeDateCondition}
            addCapitalCondition={addCapitalCondition}
            updateCapitalCondition={updateCapitalCondition}
            removeCapitalCondition={removeCapitalCondition}
            clearAllFilters={clearAllFilters}
            isOpen={mobileFiltersOpen}
            onClose={() => setMobileFiltersOpen(false)}
          />

          <section className="app__results">

            {totalRecords > 0 && (
              <ResultsToolbar
                page={page}
                totalPages={totalPages}
                pageSize={pageSize}
                totalRecords={totalRecords}
                onPageChange={changePage}
                onPageSizeChange={changePageSize}
              />
            )}

            <CompanyTable
              companies={results}
              sortField={sortField}
              sortDirection={sortDirection}
              onSort={handleSort}
              onClearAll={clearAllFilters}
              loading={loading}
              error={error}
              onRetry={retry}
            />

          </section>
        </div>
      </main>
    </div>
  );
}
