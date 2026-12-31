# Companies Dataset --- Exploratory Data Analysis (EDA)

**Project:** Company Search Website\
**Source file:** `companies.csv`\
**Analysis date:** 31 December 2026\
**Dataset size:** 600 records × 7 columns

------------------------------------------------------------------------

## 1. Purpose of this analysis

The purpose of this EDA is to understand the structure, quality, and
characteristics of the company dataset before designing the search and
filtering functionality.

The analysis focuses on:

-   Dataset structure and column types
-   Missing values and data completeness
-   Categorical distributions
-   Duplicate values and unique identifiers
-   Numerical and date distributions
-   Data quality checks
-   Implications for the search engine and filter design

The findings below are based on the supplied CSV file.

## 2. Dataset overview

  Metric                                Result
  ----------------------------------- --------
  Total records                            600
  Total columns                              7
  Unique company numbers                   600
  Unique current company names             424
  Unique non-null old company names         86
  Unique states                             10
  Unique statuses                            4
  Unique incorporation dates               584
  Unique paid-up capital values            346

### 2.1 Column details

  ----------------------------------------------------------------------------------
  Column                  Detected CSV         Distinct non-null Intended data type
                          type                            values 
  ----------------------- ---------------- --------------------- -------------------
  `company_number`        Object/string                      600 Identifier/string

  `name`                  Object/string                      424 Text

  `old_name`              Object/string                       86 Text, nullable

  `state`                 Object/string                       10 Enum/category

  `incorporated`          Object/string                      584 Date

  `status`                Object/string                        4 Enum/category

  `paid_up_capital_inr`   Integer                            346 Number
  ----------------------------------------------------------------------------------

**Implementation notes:**

-   `company_number` must remain a string. It is an identifier, not a
    number.
-   `incorporated` should be parsed into a date value during
    preprocessing.
-   `paid_up_capital_inr` should remain numeric and be compared as an
    INR amount.
-   `state` and `status` are categorical fields.
-   `old_name` is nullable and should not be treated as an invalid
    record when empty.

## 3. Missing-value analysis

  Column                    Missing values   Non-missing values
  ----------------------- ---------------- --------------------
  `company_number`                       0                  600
  `name`                                 0                  600
  `old_name`                           510                   90
  `state`                                0                  600
  `incorporated`                         0                  600
  `status`                               0                  600
  `paid_up_capital_inr`                  0                  600

Only `old_name` contains missing values.

-   90 records have a previous company name.
-   510 records do not have a previous company name in this dataset.
-   Missing old names are expected and should be represented as
    null/empty values internally.
-   The application should simply omit the previous-name row or label
    when no value is available. It should not display a misleading
    placeholder on every result.

## 4. Categorical analysis

### 4.1 State distribution

  State             Company count
  --------------- ---------------
  Uttar Pradesh                70
  Delhi                        70
  Gujarat                      67
  Rajasthan                    65
  Karnataka                    62
  Maharashtra                  60
  West Bengal                  57
  Tamil Nadu                   52
  Kerala                       52
  Telangana                    45
  **Total**               **600**

There are 10 distinct state values. Uttar Pradesh and Delhi have the
highest representation, with 70 records each. Telangana has the lowest
representation, with 45 records.

**Implication:** State is a good candidate for a predefined
single-select or multi-select filter. Filter options should be derived
from the dataset rather than manually duplicated in multiple parts of
the application.

### 4.2 Company status distribution

  Status                Records   Percentage
  ------------------- --------- ------------
  Active                    339        56.5%
  Amalgamated                91        15.2%
  Strike Off                 85        14.2%
  Under Liquidation          85        14.2%
  **Total**             **600**     **100%**

There are exactly four distinct status values.

**Implication:** Status should be an enum filter. The application should
preserve the source values and support selecting one or multiple
statuses.

## 5. Duplicate analysis

### 5.1 Current company names

  Metric                                        Result
  ------------------------------------------- --------
  Total records                                    600
  Unique current names                             424
  Names appearing more than once                   132
  Records belonging to repeated-name groups        308
  Maximum occurrences of one name                    5

Examples of repeated current company names:

  Company name                            Occurrences
  ------------------------------------- -------------
  Manthan Logistics Private Limited                 5
  Devgiri Chemicals Private Limited                 5
  Vasundhra Chemicals Private Limited               5
  Kaveriya Trading Private Limited                  5
  Sahyadriya Foods Private Limited                  4
  Parvatiya Trading Private Limited                 4
  Yashodeep Agro Private Limited                    4
  Rangoliya Textiles Private Limited                4
  Chandika Textiles Private Limited                 3
  Quillon Chemicals Private Limited                 3

Repeated company names should not automatically be treated as bad
records. Different companies may share the same name in the supplied
dataset.

**Implementation decision:** `company_number` must be the primary unique
identifier. It should be used as the record key and as the React list
key. Company name must not be used as a unique key.

### 5.2 Previous company names

  Metric                                  Result
  ------------------------------------- --------
  Non-null old-name values                    90
  Unique old-name values                      86
  Old names appearing more than once           4
  Records in repeated old-name groups          8

The following old names each occur twice:

-   Lotusfield Healthcare Pvt Ltd
-   Indrayani Healthcare Private Limited
-   Rangoliya Steels Private Limited
-   Aarohan Foods Pvt Ltd

Searching by a previous name may therefore return more than one company.
This is valid behaviour and should not be collapsed into a single
result.

### 5.3 Company number and full-row duplicates

-   Duplicate company numbers: **0**
-   Completely duplicated rows: **0**

All 600 company numbers are unique in this dataset.

## 6. Numerical analysis --- paid-up capital

The `paid_up_capital_inr` column contains integer values representing
paid-up capital in INR.

### 6.1 Descriptive statistics

  Statistic                                   Value
  -------------------- ----------------------------
  Count                                         600
  Minimum                                 ₹2,00,000
  Maximum                              ₹4,99,00,000
  Mean                              ₹2,38,03,833.33
  Median                               ₹2,33,00,000
  Standard deviation     ₹1,43,00,200 approximately
  25th percentile                      ₹1,19,50,000
  50th percentile                      ₹2,33,00,000
  75th percentile                      ₹3,59,25,000
  90th percentile                      ₹4,40,20,000
  95th percentile                      ₹4,67,05,000

There are 346 distinct capital values.

### 6.2 Suggested numerical filter operators

The application can support:

  Operator                   Example
  -------------------------- ---------------------------
  Equals                     Capital = ₹10,00,000
  Greater than               Capital \> ₹10,00,000
  Less than                  Capital \< ₹10,00,000
  Greater than or equal to   Capital ≥ ₹10,00,000
  Less than or equal to      Capital ≤ ₹10,00,000
  Between                    ₹10,00,000 and ₹30,00,000

**Implementation decision:** Store and compare the original numeric INR
value. Apply Indian currency formatting only when displaying the value.

## 7. Date analysis --- incorporation date

The `incorporated` column is stored as text in the CSV but all 600
values successfully parse as dates.

  Metric          Result
  --------------- ------------------
  Valid dates     600
  Invalid dates   0
  Missing dates   0
  Unique dates    584
  Earliest date   05 January 1985
  Latest date     17 December 2024

### 7.1 Suggested date filter operators

-   Before
-   After
-   On
-   Between

Example:

`Incorporated between 01-01-2010 and 31-12-2020`

**Implementation decision:** Convert the date string into a consistently
parsed date representation during preprocessing. Date comparisons must
operate on date values, not lexicographical string comparisons.

## 8. Company number structure

All 600 company numbers:

-   Have a length of 21 characters.
-   Match the same broad structural pattern:

`[A-Z][0-9]{5}[A-Z]{2}[0-9]{4}[A-Z]{3}[0-9]{6}`

Example:

`U63241UP2023PTC100000`

The observed segments are:

  Segment              Example    Observed position
  -------------------- ---------- -------------------
  First character      `U`        1 character
  Next five digits     `63241`    5 characters
  Next two letters     `UP`       2 characters
  Next four digits     `2023`     4 characters
  Next three letters   `PTC`      3 characters
  Last six digits      `100000`   6 characters

This is a structural validation of the values in the supplied CSV. It
does not independently verify the legal meaning of each segment or
confirm the CIN against MCA records.

**Implementation implications:**

-   Preserve the complete company number as a string.
-   Support exact and partial company-number searches.
-   Do not convert the identifier into a numeric type.
-   Parsing segments for additional search capabilities can be
    considered later, after verifying the relevant CIN conventions.

## 9. Additional data quality checks

  Check                                                            Result
  -------------------------------------------------------------- --------
  Missing company numbers                                               0
  Missing company names                                                 0
  Missing states                                                        0
  Missing statuses                                                      0
  Missing incorporation dates                                           0
  Missing paid-up capital values                                        0
  Missing old names                                                   510
  Duplicate company numbers                                             0
  Completely duplicated rows                                            0
  Invalid parsed incorporation dates                                    0
  Company numbers with unexpected length                                0
  Company numbers not matching the observed structural pattern          0
  Leading/trailing whitespace in checked text fields                    0

The dataset is reasonably clean and does not require a heavy cleaning
pipeline. The missing previous names and repeated company names should
be handled as normal data characteristics, not automatically removed.

## 10. Implications for the search engine

The EDA suggests the following initial field configuration:

  -----------------------------------------------------------------------------
  Field                   Data type         Global search     Field-specific
                                                              filter/search
  ----------------------- ----------------- ----------------- -----------------
  `company_number`        Identifier/text   Yes               Exact, contains,
                                                              starts with

  `name`                  Text              Yes               Equals, contains,
                                                              starts with, ends
                                                              with

  `old_name`              Nullable text     Yes               Equals, contains,
                                                              starts with, ends
                                                              with

  `state`                 Enum              Yes               Include/exclude
                                                              selected values

  `incorporated`          Date              Optional          Before, after,
                                                              on, between

  `status`                Enum              Yes               Include/exclude
                                                              selected values

  `paid_up_capital_inr`   Number            Optional          Equals,
                                                              greater/less
                                                              than, between
  -----------------------------------------------------------------------------

Global search can initially cover the identifier, current name, previous
name, state, and status.

Date and capital can be available through field-specific search and
advanced filters. This avoids potentially confusing global matches for
numeric fragments such as `2010` or `100000`.

### 10.1 Proposed search modes

1.  **Global search:** Search across configured searchable fields.
2.  **Company number search:** Search only the company number.
3.  **Current name search:** Search only current company names.
4.  **Previous name search:** Search only old company names.
5.  **State search:** Search state values.
6.  **Status search:** Search status values.
7.  **Advanced filtering:** Combine conditions across different field
    types.

### 10.2 Combining conditions

The filtering engine should support multiple conditions, initially with
`AND` logic.

Example:

``` text
name contains "Logistics"
AND state is "Maharashtra"
AND status is "Active"
AND incorporated after "2010-01-01"
AND paid_up_capital_inr > 1000000
```

OR conditions and nested condition groups can be introduced later if the
product needs them.

## 11. Recommended implementation decisions

Based on the EDA:

1.  **Use company number as the unique key.** It is unique across all
    600 records.
2.  **Preserve repeated company names.** Multiple records with the same
    name must remain independently searchable.
3.  **Handle missing previous names naturally.** Do not discard records
    because `old_name` is empty.
4.  **Normalize data types.** Keep identifiers as strings, dates as
    dates, and capital as numbers.
5.  **Derive enum options from the dataset.** State and status options
    should remain consistent with the source data.
6.  **Separate search from filtering.** Search determines candidate
    matches; filters narrow the result set.
7.  **Implement deterministic exact and partial matching first.** Add
    fuzzy matching after the baseline behaviour is tested.
8.  **Rank results by relevance.** Exact identifier matches should take
    priority over weaker partial matches.

## 12. Suggested next development phase

The next phase should be data normalization and search-engine design,
before building the UI.

Recommended tasks:

1.  Define the normalized company object.
2.  Convert the CSV into a JSON dataset.
3.  Define a field configuration describing each field's type and
    supported operators.
4.  Define a search-query representation.
5.  Define how filter conditions are represented and combined.
6.  Create test cases for duplicate names, old names, partial queries,
    exact CINs, dates, and numeric filters.
7.  Implement and test deterministic search and filtering.
8.  Evaluate fuzzy-search algorithms against the test cases.

A fuzzy-search library should not be selected prematurely. First
establish correct exact matching, partial matching, filtering, and
result ranking. Then compare candidate algorithms against real examples
from this dataset.

------------------------------------------------------------------------

## Appendix: Key findings at a glance

  Area                  Finding
  --------------------- -------------------------------------------------
  Dataset               600 records, 7 columns
  Data completeness     All fields complete except nullable `old_name`
  Unique identifier     600 unique company numbers
  Current names         424 unique names; repeated names exist
  Previous names        90 populated values, 86 unique
  States                10
  Statuses              4
  Incorporation dates   600 valid, 584 unique
  Paid-up capital       346 unique values
  Duplicate full rows   None
  CIN structure         All 600 match the observed 21-character pattern

**Conclusion:** The dataset is sufficiently clean for the first version
of the company search application. The main design considerations are
handling duplicate company names correctly, searching previous names,
preserving company numbers as identifiers, and supporting type-aware
filters for dates, numbers, and categorical fields.
