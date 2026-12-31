// Centralized filter schema — kept in sync with the agreed SQLite schema.
// This file is the single source of truth for enum-like values used across
// the UI (dropdowns, badges, validation) so the backend can later reuse it.

export const INDIAN_STATES = [
  "Andhra Pradesh",
  "Delhi",
  "Gujarat",
  "Karnataka",
  "Kerala",
  "Maharashtra",
  "Rajasthan",
  "Tamil Nadu",
  "Telangana",
  "Uttar Pradesh",
  "West Bengal",
];

// Agreed schema's status enum — do not invent additional values.
export const COMPANY_STATUSES = [
  "Active",
  "Amalgamated",
  "Strike Off",
  "Under Liquidation",
];

export const DATE_OPERATORS = [
  { value: "before", label: "Before" },
  { value: "after", label: "After" },
  { value: "on", label: "On" },
  { value: "between", label: "Between" },
];

export const CAPITAL_OPERATORS = [
  { value: "gt", label: "Greater than" },
  { value: "lt", label: "Less than" },
  { value: "eq", label: "Equal to" },
  { value: "between", label: "Between" },
];

export const PAGE_SIZE_OPTIONS = [10, 25, 50];

export const SORT_FIELDS = [
  { value: "name", label: "Company Name" },
  { value: "incorporationDate", label: "Incorporation Date" },
  { value: "paidUpCapital", label: "Paid-up Capital" },
];
