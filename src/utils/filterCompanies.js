// Pure filtering/sorting logic, deliberately kept outside React components.
// Each function here maps fairly directly onto a SQL WHERE clause, so this
// module is the thing to port when the backend/SQLite integration lands.
//
// Filter state shape:
// {
//   search: string,
//   states: string[],            // OR'd together
//   statuses: string[],           // OR'd together
//   dateConditions: [             // AND'd together
//     { id, operator: 'before'|'after'|'on'|'between', date, dateTo }
//   ],
//   capitalConditions: [          // AND'd together
//     { id, operator: 'gt'|'lt'|'eq'|'between', value, valueTo }
//   ],
// }

export function createEmptyFilters() {
  return {
    search: "",
    states: [],
    statuses: [],
    dateConditions: [],
    capitalConditions: [],
  };
}

function matchesSearch(company, search) {
  if (!search) return true;
  const q = search.trim().toLowerCase();
  if (!q) return true;
  return (
    company.name.toLowerCase().includes(q) ||
    company.cin.toLowerCase().includes(q) ||
    (company.previousName && company.previousName.toLowerCase().includes(q))
  );
}

function matchesStates(company, states) {
  if (!states || states.length === 0) return true;
  return states.includes(company.state);
}

function matchesStatuses(company, statuses) {
  if (!statuses || statuses.length === 0) return true;
  return statuses.includes(company.status);
}

function matchesDateCondition(companyDate, condition) {
  const d = new Date(companyDate).getTime();
  switch (condition.operator) {
    case "before":
      return condition.date ? d < new Date(condition.date).getTime() : true;
    case "after":
      return condition.date ? d > new Date(condition.date).getTime() : true;
    case "on":
      if (!condition.date) return true;
      return companyDate === condition.date;
    case "between": {
      if (!condition.date || !condition.dateTo) return true;
      const from = new Date(condition.date).getTime();
      const to = new Date(condition.dateTo).getTime();
      return d >= from && d <= to;
    }
    default:
      return true;
  }
}

function matchesDateConditions(company, conditions) {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((c) => matchesDateCondition(company.incorporationDate, c));
}

function matchesCapitalCondition(amount, condition) {
  switch (condition.operator) {
    case "gt":
      return condition.value !== "" && condition.value != null
        ? amount > Number(condition.value)
        : true;
    case "lt":
      return condition.value !== "" && condition.value != null
        ? amount < Number(condition.value)
        : true;
    case "eq":
      return condition.value !== "" && condition.value != null
        ? amount === Number(condition.value)
        : true;
    case "between": {
      if (condition.value === "" || condition.value == null) return true;
      if (condition.valueTo === "" || condition.valueTo == null) return true;
      return amount >= Number(condition.value) && amount <= Number(condition.valueTo);
    }
    default:
      return true;
  }
}

function matchesCapitalConditions(company, conditions) {
  if (!conditions || conditions.length === 0) return true;
  return conditions.every((c) => matchesCapitalCondition(company.paidUpCapital, c));
}

export function filterCompanies(companies, filters) {
  return companies.filter(
    (company) =>
      matchesSearch(company, filters.search) &&
      matchesStates(company, filters.states) &&
      matchesStatuses(company, filters.statuses) &&
      matchesDateConditions(company, filters.dateConditions) &&
      matchesCapitalConditions(company, filters.capitalConditions)
  );
}

export function sortCompanies(companies, sortField, sortDirection) {
  if (!sortField) return companies;
  const dir = sortDirection === "desc" ? -1 : 1;
  const sorted = [...companies].sort((a, b) => {
    let av = a[sortField];
    let bv = b[sortField];
    if (sortField === "incorporationDate") {
      av = new Date(av).getTime();
      bv = new Date(bv).getTime();
    } else if (sortField === "name") {
      av = av.toLowerCase();
      bv = bv.toLowerCase();
    }
    if (av < bv) return -1 * dir;
    if (av > bv) return 1 * dir;
    return 0;
  });
  return sorted;
}

export function countActiveFilters(filters) {
  let count = 0;
  if (filters.search && filters.search.trim()) count += 1;
  count += filters.states.length;
  count += filters.statuses.length;
  count += filters.dateConditions.length;
  count += filters.capitalConditions.length;
  return count;
}
