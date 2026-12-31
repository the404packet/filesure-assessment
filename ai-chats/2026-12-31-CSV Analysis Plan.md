---
title: "CSV Analysis Plan"
source: "https://chatgpt.com/c/6b35e1ed-53cc-83ee-ab16-d0f295363ba8"
model: "gpt-6"
model_slug: "gpt-6"
create_time: "2026-12-31T05:02:37.866Z"
update_time: "2026-12-31T05:26:47.235Z"
exported_at: "2026-12-31T17:26:12.578Z"
author: "ChatGPT"
word_count: 6998
line_count: 1557
message_count: 20
---

Link - https://chatgpt.com/c/6b35e1ed-53cc-83ee-ab16-d0f295363ba8
<br>
# CSV Analysis Plan

```text
User · 10:33

I have to build a company search website for my internship assignment. I have a CSV file containing around 600 company records.

I want to make a clean and professional website where users can search for companies. The search should work even if someone makes spelling mistakes or types only part of a company name. It should also search using old company names and company numbers.

Users should be able to filter companies by state and company status.

When someone searches, show the matching companies in a neat list or card layout with useful information like company name, registration number, state, status and other details that help identify the correct company.

Make the website look modern but professional, something that would actually be used by people like CAs, lawyers and business owners. Keep the design simple, easy to understand and comfortable to use. It should work properly on both mobile and desktop.

I am a student, so guide me through the development step by step. Don't make everything unnecessarily complicated. Explain the important decisions in simple language and help me understand how the different parts work.

First, let's understand the CSV data and plan how to build this. Don't start writing the entire application at once. Let's do it step by step.

I have attached the CSV file.
```

```text
ChatGPT · 10:33

Let's approach this like a real product rather than immediately jumping into coding.

We will build the website in small stages. First, understand the data, then decide the search strategy, design the interface, and finally implement everything incrementally.

The good news is that **600 records is a relatively small dataset**. We don't need Elasticsearch, a complicated database cluster, or an elaborate backend just to make search work well.

# Step 1 - Understanding the CSV

I've inspected your uploaded `companies.csv`.

<box border radius="lg" padding={3} gap={3}>
  **Dataset overview**
  <grid columns={2} gap={3}>
    <grid-item>
      <title size="2xl" color="default" tabularNums>600</title>
      <caption>Total companies</caption>
    </grid-item>
    <grid-item>
      <title size="2xl" color="default" tabularNums>7</title>
      <caption>Columns</caption>
    </grid-item>
    <grid-item>
      <title size="2xl" color="default" tabularNums>10</title>
      <caption>States represented</caption>
    </grid-item>
    <grid-item>
      <title size="2xl" color="default" tabularNums>4</title>
      <caption>Status categories</caption>
    </grid-item>
  </grid>
  <divider color="subtle"/>
  <row align="center" justify="between">
    **Data completeness**
    <badge color="success">Mostly complete</badge>
  </row>
  Six columns have no missing values. Only `old_name` contains missing values, which is expected because not every company has a previous name.
</box>

## 1.1 What information do we have?

Your CSV contains these seven columns:

| Column | Purpose |
|---|---|
| `company_number` | Unique company registration number |
| `name` | Current company name |
| `old_name` | Previously registered company name |
| `state` | Registered state |
| `incorporated` | Date of incorporation |
| `status` | Current company status |
| `paid_up_capital_inr` | Paid-up capital in INR |

An example record from your dataset:

<box border radius="lg" padding={3} gap={2}>
  <title size="lg">Quillon Agro India Limited</title>
  <text color="secondary" size="xs">Company record example</text>
  <divider color="subtle"/>
  | Field | Value |
  |---|---|
  | Registration no. | U91543WB1991PTC100411 |
  | Previous name | Everline Foods Pvt Ltd |
  | State | West Bengal |
  | Incorporated | 04 Oct 1991 |
  | Status | Active |
  | Paid-up capital | ₹4.74 Cr |
</box>

## 1.2 Important observations

A few things matter when designing the search engine:

- **600 unique registration numbers:** Every company has a distinct company number.
- **424 unique current names:** Some current company names are repeated.
- **90 records have an old name:** Previous names will be important for search.
- **10 states:** State filtering will be straightforward.
- **4 statuses:** Status filtering will also be straightforward.
- **584 unique incorporation dates:** There are some repeated dates.

One particularly important point: searching only the current `name` column would be insufficient. We need to search `old_name` and `company_number` too.

## 1.3 Data quality findings

There are a few things we should account for:

**A. Duplicate company names**

308 rows belong to groups where the current company name appears more than once.

For example, `Manthan Logistics Private Limited` appears five times.

This means we should never identify a company by its name alone. The company number (CIN) should be our unique identifier.

**B. Previous company names**

Only 90 records have a previous name.

We should treat an empty `old_name` as normal rather than displaying something like `N/A` everywhere.

**C. Status distribution**

<box border radius="lg" padding={3} gap={3}>
  {#each [{name:"Active",n:339},{name:"Amalgamated",n:91},{name:"Strike Off",n:85},{name:"Under Liquidation",n:85}] as s}
    <box gap={1}>
      <row justify="between">
        **{s.name}**
        <text tabularNums color="secondary">{s.n} ({(s.n/600*100).toFixed(1)}%)</text>
      </row>
      <box background="surface-tertiary" radius="full" height="8px" clip>
        <box background="#64748b" radius="full" height="8px" width={`${s.n/600*100}%`}/>
      </box>
    </box>
  {/each}
</box>

**D. Dates and capital**

- All 600 incorporation dates are valid date values.
- Paid-up capital ranges from ₹2 lakh to ₹4.99 crore.
- We should format dates and capital values for readability rather than showing raw CSV values.

---

# Step 2 - Planning the application

Before coding, let's decide how the application should behave.

## 2.1 Search functionality

I recommend using **Fuse.js** for fuzzy searching.

It is a lightweight JavaScript search library that supports approximate matching, which is useful when users make spelling mistakes.

For example:

| User searches | Expected result |
|---|---|
| Chandika Textiles | Chandika Textiles Private Limited |
| Chandika Textil | Chandika Textiles Private Limited |
| Everline Foods | Quillon Agro India Limited |
| U91543WB1991PTC100411 | Exact company |
| Manthan Logistics | All matching companies |

We will configure Fuse.js to search across three fields:

1. `name` - current company name.
2. `old_name` - previous company name.
3. `company_number` - registration number.

We should also give registration-number matches priority. If someone enters a complete CIN, an exact match should appear first rather than relying on fuzzy scoring.

### How the search will work

<box border radius="lg" padding={3} gap={2} align="center">
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **User enters search query**
    <caption>Example: Chandika Textil</caption>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Normalize the search input**
    <caption>Lowercase, trim spaces, standardize text</caption>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Search using Fuse.js**
    <caption>Current name, old name, company number</caption>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Apply filters**
    <caption>State and company status</caption>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box border={{size:1,color:"#16A34A"}} radius="md" padding={3} width="100%" align="center">
    **Display matching companies**
    <caption>Sorted results with useful identifying information</caption>
  </box>
</box>

One important distinction: fuzzy search and partial search aren't exactly the same. We'll configure and test both rather than assuming one automatically handles every search case.

## 2.2 Filters

Keep the filters simple and immediately accessible.

- **State:** Dropdown containing the 10 states.
- **Company status:** Dropdown containing the four statuses.
- **Clear filters:** Reset the selected filters.

Filters should work together with the search query.

For example, someone should be able to search `Chandika`, select Maharashtra, and select Active without losing their search query.

## 2.3 Results layout

For this kind of application, I recommend a **professional table layout on desktop and compact cards on mobile**.

<text color="secondary" size="xs" weight="medium">DESKTOP LAYOUT CONCEPT</text>
<box border radius="lg" padding={3} gap={3}>
  <row align="center" justify="between">
    **Company Directory**
    <badge color="success">600 records</badge>
  </row>
  <box border radius="md" padding={2}>
    <row align="center" gap={2}>
      <icon name="search" color="secondary"/>
      <text color="secondary" size="sm">Search company name, CIN or old name...</text>
    </row>
  </box>
  <row gap={2}>
    <box flex="1" background="surface-secondary" radius="md" padding={2}>
      <text size="xs" color="secondary">All states</text>
    </box>
    <box flex="1" background="surface-secondary" radius="md" padding={2}>
      <text size="xs" color="secondary">All statuses</text>
    </box>
  </row>
  <divider color="subtle"/>
  <row justify="between">
    **Company name**
    **Status**
  </row>
  {#each [{name:"Chandika Textiles Private Limited",cin:"U63241UP2023PTC100000",state:"Uttar Pradesh",status:"Strike Off"},{name:"Bluepeak Infra India Limited",cin:"U26441RJ1988PLC100137",state:"Rajasthan",status:"Active"},{name:"Kaveriya Trading India Private Limited",cin:"U63583TN2003PTC100274",state:"Tamil Nadu",status:"Strike Off"}] as c}
    <box gap={1}>
      <row justify="between" align="center">
        **{c.name}**
        <badge color={c.status==="Active"?"success":"secondary"}>{c.status}</badge>
      </row>
      <text color="secondary" size="xs">{c.cin}</text>
      <text color="secondary" size="xs">{c.state}</text>
      <divider color="subtle"/>
    </box>
  {/each}
  <caption>Illustrative layout using records from your CSV, not a working search interface.</caption>
</box>

Each result should show:

- Company name
- CIN
- Previous name, when available
- State
- Incorporation date
- Status
- Paid-up capital

We can later add a company details view if the assignment warrants it.

---

# Step 3 - Technology choices

I would avoid introducing unnecessary infrastructure.

Here's my proposed stack:

| Technology | Responsibility |
|---|---|
| React | User interface |
| Vite | Development and build tooling |
| JavaScript | Application logic |
| Fuse.js | Fuzzy search |
| CSS | Styling and responsive layout |
| CSV → JSON | Preparing the dataset |

### Do we need a backend?

For the initial version, **no**.

600 records can comfortably be loaded into the browser as JSON. Search and filtering can happen locally.

This means:

- No database setup.
- No API development.
- No server-side search infrastructure.
- Faster development and easier debugging.

If the assignment later requires server-side functionality, we can introduce a backend without changing the overall search experience.

## Proposed project structure

<CodeBlock language="text" editable>
company-search/
├── public/
│   └── companies.json
├── src/
│   ├── components/
│   │   ├── SearchBar.jsx
│   │   ├── FilterPanel.jsx
│   │   ├── CompanyTable.jsx
│   │   └── CompanyCard.jsx
│   ├── utils/
│   │   └── search.js
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── index.html
└── package.json
</CodeBlock>

We'll build these files gradually, not all at once.

---

# Step 4 - Development roadmap

Here's the order I'd follow:

<list connector="solid" marker="number" gap={2}>
  <list-item>
    **Data preparation**

    Convert CSV into JSON, verify records, handle empty previous names and preserve CIN values.
  </list-item>
  <list-item>
    **Basic application setup**

    Set up React and Vite, create the main page and establish the visual foundation.
  </list-item>
  <list-item>
    **Basic search**

    Display records and implement normal partial-name and CIN searches.
  </list-item>
  <list-item>
    **Fuzzy search**

    Integrate Fuse.js and tune typo tolerance and old-name matching.
  </list-item>
  <list-item>
    **Filters**

    Implement state and status filters, including combined filtering.
  </list-item>
  <list-item>
    **UI refinement**

    Responsive layout, status indicators, empty states, loading states and pagination.
  </list-item>
  <list-item>
    **Testing**

    Test misspellings, duplicate names, old names, exact CINs, filters and mobile layouts.
  </list-item>
</list>

---

# Before we start coding

I have two design decisions I'd like to settle.

**1. Visual direction**

<box gap={2}>
  <row align="start" gap={3}>
    <AsyncImage query="minimal professional corporate SaaS dashboard white background navy typography data table UI" aspectRatio="5:4" maxWidth="112px"/>
    <box flex="1" gap={1}>
      **A. Traditional professional**

      White background, navy accents, clean tables, restrained styling. Think business information portals.
    </box>
  </row>
  <divider color="subtle"/>
  <row align="start" gap={3}>
    <AsyncImage query="modern minimal SaaS dashboard warm off white background charcoal typography subtle beige professional UI" aspectRatio="5:4" maxWidth="112px"/>
    <box flex="1" gap={1}>
      **B. Modern minimal**

      Off-white background, charcoal typography, subtle borders and more breathing room.
    </box>
  </row>
</box>

**2. Search experience**

I'd recommend a single search bar with filters underneath, rather than separate search fields for company name, CIN and old name.

My recommendation is **B with a unified search bar**. It will feel like a modern professional product without becoming visually complicated.

Once we settle this, our first coding task will be preparing the JSON dataset and testing the search logic independently, before building the actual interface.
```

```text
User · 10:39

My approach would be if user searches directly we will match againast all entries in all columns and return matching results 
also we will give it a  filter option like he may seach by id so he will only put id or search by name so he is going to put this way the results will contian less noise
Also we can for dates and numerical figure we can gie filter like greater than lesser than for dates as well 
for enums also we can do it

and at end we can do fuzzy search or any another algorithm we would decide on later
```

```text
ChatGPT · 10:39

I actually prefer this approach. You're thinking about the search as a **search system with multiple ways to query data**, rather than just putting Fuse.js behind a search bar.

Let's build around this idea. I would make one important distinction: **searching and filtering should be separate operations**, even though they work together to produce the final results.

## 1. Two ways to search

### A. Global search

The default behaviour.

When a user enters a query, we search across all relevant company fields.

For example, searching `Everline Foods` could find a company through its old name, even if its current name is completely different.

Global search should consider:

- Company name
- Old company name
- Company number
- State
- Company status
- Other searchable text fields

This gives users the freedom to search without knowing exactly which field contains the information.

### B. Field-specific search

Sometimes users know exactly what they are looking for. We should let them narrow the search to a particular field.

For example:

| Search field | Query | Behaviour |
|---|---|---|
| All fields | Everline Foods | Search all relevant fields |
| Company name | Quillon | Search current names |
| Old name | Everline | Search previous names |
| Company number | U91543WB | Search registration numbers |
| State | Maharashtra | Search state values |
| Status | Active | Search status values |

This reduces irrelevant results and gives users more control.

## 2. Advanced filters

This is where your idea becomes more interesting.

Instead of limiting filters to dropdowns, we can support operators based on the data type of each column.

Different data types need different operations.

### A. Text fields

For company names and old names:

- Contains
- Does not contain
- Starts with
- Ends with
- Is exactly

### B. Numerical fields

For paid-up capital:

- Equals
- Greater than
- Less than
- Greater than or equal to
- Less than or equal to
- Between

Example:

`Paid-up capital > ₹10,00,000`

### C. Date fields

For incorporation date:

- Before
- After
- On
- Between

Example:

`Incorporated after 01-01-2010`

### D. Enum fields

For state and company status, we can use predefined values instead of free-text input.

- Select one or multiple states.
- Select one or multiple statuses.
- Include or exclude selected values.

This avoids inconsistent values and makes filtering predictable.

## 3. How everything should work together

I suggest this processing sequence:

<box border radius="lg" padding={3} gap={2} align="center">
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Company dataset**
    <caption>All 600 company records</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Search scope**
    <caption>All fields / Specific field</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Search matching**
    <caption>Exact and partial matching</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Advanced filters**
    <caption>Text, numeric, date and enum conditions</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Fuzzy matching**
    <caption>Recover relevant results from spelling mistakes</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box border={{size:1,color:"#16A34A"}} radius="md" padding={3} width="100%" align="center">
    **Final results**
    <caption>Relevant companies, sorted and displayed</caption>
  </box>
</box>

One technical detail: fuzzy matching should ideally be part of the search-matching stage, not a completely separate filter that removes exact matches.

We can implement it in phases:

1. Exact matching.
2. Partial matching.
3. Fuzzy matching.
4. Ranking results by relevance.

This also gives us a way to test each improvement independently.

## 4. One more important design decision: combining conditions

Advanced filtering becomes much more useful when users can combine conditions.

For example:

<box border radius="lg" padding={3} gap={3}>
  **Advanced search**
  <row align="center" justify="between">
    <text color="secondary" size="xs" weight="medium">CONDITION 1</text>
    <badge>Text</badge>
  </row>
  <box background="surface-secondary" radius="md" padding={2} gap={1}>
    <text weight="medium" size="sm">Company name</text>
    <text color="secondary" size="xs">Contains</text>
    **Logistics**
  </box>
  <row justify="center">
    <badge color="info">AND</badge>
  </row>
  <row align="center" justify="between">
    <text color="secondary" size="xs" weight="medium">CONDITION 2</text>
    <badge>Date</badge>
  </row>
  <box background="surface-secondary" radius="md" padding={2} gap={1}>
    <text weight="medium" size="sm">Incorporation date</text>
    <text color="secondary" size="xs">After</text>
    **01 January 2010**
  </box>
  <row justify="center">
    <badge color="info">AND</badge>
  </row>
  <row align="center" justify="between">
    <text color="secondary" size="xs" weight="medium">CONDITION 3</text>
    <badge>Enum</badge>
  </row>
  <box background="surface-secondary" radius="md" padding={2} gap={1}>
    <text weight="medium" size="sm">Company status</text>
    <text color="secondary" size="xs">Is</text>
    **Active**
  </box>
  <divider color="subtle"/>
  <text color="secondary" size="xs">Illustrative query</text>
  **Find logistics companies incorporated after 2010 that are active.**
</box>

We don't necessarily need a complicated query builder immediately. But we should design our filtering logic so adding multiple conditions later is easy.

## 5. How I would structure the search engine internally

Rather than writing separate search logic for every field, we can create a small field configuration.

For example:


This is an illustrative configuration, not the complete implementation.

The advantage is that our application can understand what operations are valid for each column without hardcoding the entire filtering system.

We can also use this configuration later to generate filter controls dynamically.

---

## My proposed development direction

I would divide the implementation into three independent parts:

1. **Data layer:** Read, normalize and understand company records.
2. **Search engine:** Global search, field-specific search, operators, filtering and eventually fuzzy matching.
3. **Presentation layer:** Search interface, filter controls and company results.

This separation will make debugging and future improvements much easier.

**One thing I want to establish before implementation:** Let's not commit to Fuse.js yet. We can first implement exact and partial matching ourselves, understand how the results behave, and then evaluate Fuse.js or another algorithm against actual test cases from your dataset.

### Next step

Let's start with the data layer.

We'll inspect the actual CSV schema, identify the data types, unique values, missing values and duplicate records, and prepare a field configuration for the search engine.

No UI or full application code yet. We'll get the foundation right first.
```

```text
User · 10:41

lets proceed with eda for this dataset
```

```text
ChatGPT · 10:41

# EDA - Exploratory Data Analysis of the Companies Dataset

Let's treat this as the first engineering phase of the project.

The objective of EDA isn't just to generate statistics. We want to understand:

1. What kind of data we have.
2. How clean and consistent it is.
3. Which fields can be searched.
4. Which fields can be filtered and what operators they support.
5. What edge cases our search engine needs to handle.

I've run the analysis against the actual `companies.csv`.

## 1. Dataset overview

<grid columns={2} gap={2}>
  <grid-item>
    <box border radius="lg" padding={3}>
      <title size="2xl" tabularNums>600</title>
      <text color="secondary" size="xs">Total records</text>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3}>
      <title size="2xl" tabularNums>7</title>
      <text color="secondary" size="xs">Columns</text>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3}>
      <title size="2xl" tabularNums>0</title>
      <text color="secondary" size="xs">Completely duplicated rows</text>
    </box>
  </grid-item>
  <grid-item>
    <box border radius="lg" padding={3}>
      <title size="2xl" tabularNums>600</title>
      <text color="secondary" size="xs">Unique company numbers</text>
    </box>
  </grid-item>
</grid>

The dataset contains 600 rows and 7 columns.

### Column structure

| Column | Detected type | Unique values |
|---|---|---:|
| company_number | String | 600 |
| name | String | 424 |
| old_name | String | 86 |
| state | Categorical | 10 |
| incorporated | Date (currently string) | 584 |
| status | Categorical | 4 |
| paid_up_capital_inr | Integer | 346 |

An important distinction: `incorporated` is currently loaded as a string by pandas. We should convert it to a proper date type during preprocessing.

Similarly, `company_number` should remain a string, not a number. It is an identifier, not a quantity.

## 2. Missing value analysis

<box border radius="lg" padding={3} gap={3}>
  <row justify="between" align="center">
    **Missing values by column**
    <badge color="success">Clean</badge>
  </row>
  {#each [{n:"company_number",v:0},{n:"name",v:0},{n:"old_name",v:510},{n:"state",v:0},{n:"incorporated",v:0},{n:"status",v:0},{n:"paid_up_capital_inr",v:0}] as x}
    <box gap={1}>
      <row justify="between">
        <text size="sm">{x.n}</text>
        <text size="sm" color={x.v?"secondary":"success"} tabularNums>{x.v} / 600</text>
      </row>
      <box height="7px" radius="full" background="surface-tertiary" clip>
        {#if x.v>0}
          <box height="7px" radius="full" background="#D69A40" width={`${x.v/600*100}%`}/>
        {:else}
          <box height="7px" radius="full" background="#16A34A" width="0%"/>
        {/if}
      </box>
    </box>
  {/each}
</box>

Only `old_name` contains missing values.

| Metric | Result |
|---|---:|
| Records with old name | 90 |
| Records without old name | 510 |
| Old names unique | 86 |
| Old names appearing more than once | 4 |

**Interpretation:** Missing old names are expected. We shouldn't remove these records or replace missing values with arbitrary strings.

In the application, an absent previous name should simply mean that no previous name is available in this dataset.

## 3. Categorical analysis

These fields will be particularly useful for dropdowns and multi-select filters.

### 3.1 State distribution

<Chart content={{chartType:"bar",meta:{description:"Number of companies registered in each state."},xKey:"state",series:[{dataKey:"count",label:"Companies"}],layout:"vertical",data:[{state:"Uttar Pradesh",count:70},{state:"Delhi",count:70},{state:"Gujarat",count:67},{state:"Rajasthan",count:65},{state:"Karnataka",count:62},{state:"Maharashtra",count:60},{state:"West Bengal",count:57},{state:"Tamil Nadu",count:52},{state:"Kerala",count:52},{state:"Telangana",count:45}]}}/>

All 10 states have records. Uttar Pradesh and Delhi have the highest representation, with 70 each.

### 3.2 Company status distribution

<Chart content={{chartType:"pie",meta:{description:"Distribution of the four status categories."},nameKey:"status",valueKey:"count",data:[{status:"Active",count:339},{status:"Amalgamated",count:91},{status:"Strike Off",count:85},{status:"Under Liquidation",count:85}]}}/>

| Status | Records | Percentage |
|---|---:|---:|
| Active | 339 | 56.5% |
| Amalgamated | 91 | 15.2% |
| Strike Off | 85 | 14.2% |
| Under Liquidation | 85 | 14.2% |

**Observation:** We have exactly four status categories. This is a good candidate for a multi-select enum filter.

We should preserve these exact values in the dataset rather than silently renaming them.

## 4. Duplicate analysis

This is one of the most important findings for our application.

### 4.1 Duplicate company names

There are:

- 424 unique current company names.
- 132 names that appear more than once.
- 308 records belonging to those repeated-name groups.
- Maximum occurrence of a single name: 5.

Examples:

| Company name | Occurrences |
|---|---:|
| Manthan Logistics Private Limited | 5 |
| Devgiri Chemicals Private Limited | 5 |
| Vasundhra Chemicals Private Limited | 5 |
| Kaveriya Trading Private Limited | 5 |
| Sahyadriya Foods Private Limited | 4 |

This is not necessarily bad data.

Two companies can have the same registered name in different states or jurisdictions. We need to investigate individual records using their CINs.

For example, the same company name may have:
- Different company numbers.
- Different incorporation dates.
- Different states.
- Different statuses.

<badge color="success">Design decision</badge>

**Company number must be our primary unique identifier.** Never use the company name as a database key or React list key.

### 4.2 Duplicate previous names

There are 90 non-null previous-name values, of which 86 are unique.

Four previous names occur twice:

- Lotusfield Healthcare Pvt Ltd
- Indrayani Healthcare Private Limited
- Rangoliya Steels Private Limited
- Aarohan Foods Pvt Ltd

This matters because searching an old name might legitimately return multiple companies.

### 4.3 Duplicate company numbers

<badge color="success">No duplicates</badge>

All 600 company numbers are unique.

There are also no completely duplicated rows.

This gives us a reliable identifier for each record.

## 5. Numerical analysis

Our only numerical field is `paid_up_capital_inr`.

<box border radius="lg" padding={3} gap={3}>
  **Paid-up capital statistics**
  <grid columns={2} gap={3}>
    <grid-item>
      <caption>Minimum</caption>
      <title size="xl" tabularNums>₹2 lakh</title>
    </grid-item>
    <grid-item>
      <caption>Maximum</caption>
      <title size="xl" tabularNums>₹4.99 Cr</title>
    </grid-item>
    <grid-item>
      <caption>Mean</caption>
      <title size="xl" tabularNums>₹23.80 lakh</title>
    </grid-item>
    <grid-item>
      <caption>Median</caption>
      <title size="xl" tabularNums>₹23.30 lakh</title>
    </grid-item>
  </grid>
  <divider color="subtle"/>
  **Percentiles**
  | Percentile | Capital |
  |---|---:|
  | 25th | ₹11.95 lakh |
  | 50th | ₹23.30 lakh |
  | 75th | ₹35.925 lakh |
  | 90th | ₹44.02 lakh |
  | 95th | ₹46.705 lakh |
</box>

There are 346 distinct capital values among the 600 records.

### What filtering should support

I suggest these operators:

| Operator | Example |
|---|---|
| Equals | Capital = ₹10 lakh |
| Greater than | Capital > ₹10 lakh |
| Less than | Capital < ₹10 lakh |
| Greater or equal | Capital ≥ ₹10 lakh |
| Less or equal | Capital ≤ ₹10 lakh |
| Between | ₹10 lakh and ₹30 lakh |

We should store and compare the original integer values in INR. Currency formatting should happen only when displaying results.

## 6. Date analysis

The incorporation dates are valid and parse successfully.

<box border radius="lg" padding={3} gap={2}>
  **Incorporation date range**
  <row justify="between">
    <box gap={1}>
      <caption>Earliest</caption>
      **05 Jan 1985**
    </box>
    <box gap={1}>
      <caption>Latest</caption>
      **17 Dec 2024**
    </box>
  </row>
  <divider color="subtle"/>
  <row justify="between">
    <text color="secondary" size="sm">Unique dates</text>
    **584**
  </row>
  <row justify="between">
    <text color="secondary" size="sm">Valid dates</text>
    **600 / 600**
  </row>
</box>

For incorporation date, we should support:

- Before
- After
- On
- Between

For example:

`Incorporated between 01-01-2010 and 31-12-2020`

One thing to remember: date comparisons should use actual date values, not string comparisons.

---

## 7. Company number analysis

All 600 company numbers follow the same structural pattern.

They are 21 characters long.

For example:

`U63241UP2023PTC100000`

The structure is:

| Segment | Example | Meaning |
|---|---|---|
| First character | U | Listing category indicator |
| Next 5 digits | 63241 | Industry/activity code |
| Next 2 letters | UP | State code |
| Next 4 digits | 2023 | Incorporation year |
| Next 3 letters | PTC | Company type/category |
| Last 6 digits | 100000 | Registration number component |

All 600 records match this structural pattern.

**Important:** We can use this structure to improve searching and possibly derive information for display, but the CIN should remain stored as its original string. We should not assume that every segment can be interpreted without considering the applicable MCA conventions.

A useful future enhancement would be allowing users to search by the state or year embedded in a CIN, but I wouldn't prioritize that over normal search and filters.

## 8. Data quality checks

Let's consolidate the results.

| Check | Result | Assessment |
|---|---|---|
| Missing company numbers | 0 | Good |
| Missing company names | 0 | Good |
| Missing states | 0 | Good |
| Missing statuses | 0 | Good |
| Missing incorporation dates | 0 | Good |
| Missing capital values | 0 | Good |
| Missing old names | 510 | Expected |
| Duplicate company numbers | 0 | Good |
| Duplicate complete rows | 0 | Good |
| Invalid incorporation dates | 0 | Good |
| Inconsistent whitespace | 0 | Good |
| Invalid CIN structure | 0 | Good |

The dataset is reasonably clean. We don't need a heavy data-cleaning pipeline.

However, there is one important distinction:

**Clean data doesn't mean unique company names.** Duplicate names are legitimate cases that our application must handle.

## 9. What EDA tells us about our search engine

Now let's translate the findings into engineering decisions.

This is the field configuration I would establish.

| Field | Data type | Global search | Filter |
|---|---|---|---|
| company_number | Identifier | Yes | Exact, contains, starts with |
| name | Text | Yes | Text operators |
| old_name | Text | Yes | Text operators |
| state | Enum | Yes | Include/exclude |
| incorporated | Date | Optional | Date operators |
| status | Enum | Yes | Include/exclude |
| paid_up_capital_inr | Number | Optional | Numeric operators |

I would make incorporation date and capital optional in global search because searching `2010` or `100000` across every field could produce confusing results. Users can explicitly select those fields instead.

We can revisit this after testing.

### Proposed search behaviour

| Search mode | Behaviour |
|---|---|
| Global | Search all configured searchable fields |
| Company number | Search only CIN |
| Company name | Search current company names |
| Previous name | Search old company names |
| State | Search state values |
| Status | Search status values |
| Advanced | Apply conditions across different field types |

The advanced filters should be composable.

For example:


Later, we can introduce OR conditions as well.

---

# 10. Final EDA conclusions

Here are the decisions I would carry forward:

1. **CIN is the unique identifier.** All 600 records have unique company numbers.
2. **Preserve duplicate company names.** Never discard records just because their names match.
3. **Handle missing old names naturally.** Don't treat them as invalid records.
4. **Use actual data types.** Dates as dates, capital as numbers, identifiers as strings.
5. **Keep categorical values controlled.** State and status should use values from the dataset.
6. **Separate search from filtering.** Global search and field-specific search should be independent capabilities.
7. **Introduce fuzzy matching later.** First establish correct exact and partial matching.

## 11. What should we do next?

I suggest our next step is to design the **data normalization and search engine architecture**.

Before building the UI, we should establish:

- What the normalized company object looks like.
- How we represent search queries.
- How we represent filter conditions.
- How multiple conditions are evaluated.
- How we rank results.

I would also create a small test dataset containing duplicate names, old names, partial queries and CINs to validate our implementation.

<box border radius="lg" padding={3} gap={2}>
  **My recommendation**

  Don't start with Fuse.js or any other fuzzy-search library yet.

  Build a deterministic search engine first. Once exact matching, partial matching and filtering work correctly, we can benchmark fuzzy-search algorithms against it.
</box>

That way, we understand what we're building instead of just integrating a library and hoping it works.
```

```text
User · 10:42

give me this eda as a md file to keep as a record
```

```text
ChatGPT · 10:43

<row align="center" gap={3}>
  <box background="surface-secondary" radius="lg" size="48px" align="center" justify="center">
    <icon name="file-text" size="2xl"/>
  </box>
  <box flex="1" gap={1}>
    **Company Dataset — EDA Report**
    <caption>Markdown · 18 KB · 31 December 2026</caption>
  </box>
  <badge color="success">Ready</badge>
</row>

[Download company_dataset_eda.md](sandbox:/mnt/data/company_dataset_eda.md)

The report includes dataset statistics, missing values, duplicate analysis, distributions, data quality checks, and the resulting search-engine design decisions.

You can keep it in your project's documentation folder as `docs/eda.md`.
```

```text
User · 10:45

I think only last column inr one needs normalization also if we do it will it affect the search as the actual numbers are gone and we dont want to build a prediction we want search engine so normaliation relevant here??
```

````text
ChatGPT · 10:45

You're right to question that. We're building a search engine, not a machine learning model. So we shouldn't apply normalization just because it's a common data preprocessing step.

There are actually two different things here:

1. **Data normalization (database design):** Structuring data to reduce redundancy.
2. **Feature normalization (ML/statistics):** Scaling numerical values to a common range, such as 0-1 or standard scores.

Neither is automatically necessary for our application.

## What should we do with paid-up capital?

Suppose the CSV contains:


We should preserve that exact value.

We can display it as:


But internally, it remains `2500000`.

This is important because users may want to apply conditions like:


Or:


If we scale the values to 0-1, we'd lose the intuitive relationship with actual INR amounts and would need to reverse the transformation for user-entered filters.

## What preprocessing is actually relevant?

I'd separate it into three categories:

| Operation | Required? | Reason |
|---|---|---|
| Convert dates to date values | Yes | Reliable date comparisons |
| Preserve capital as integer | Yes | Numeric filtering and sorting |
| Scale capital to 0-1 | No | No ML model involved |
| Format capital for display | Yes, at UI level | Readability |
| Convert CIN to number | Never | It's an identifier |
| Trim text whitespace | Yes, defensively | Consistent matching |
| Lowercase search comparison | Yes | Case-insensitive search |

## One distinction: search normalization

We might still normalize text *for comparison*.

For example:


This means:

- `  QUILLON Agro  `
- `quillon agro`
- `Quillon   Agro`

Can be compared consistently.

But we don't overwrite the original company name. We retain the original value for display.

## My recommended data architecture

<box border radius="lg" padding={3} gap={2}>
  **Original company record**
  ```json
  {
    "name": "Quillon Agro India Limited",
    "paid_up_capital_inr": 2500000
  }
  ```
  <icon name="arrow-down" color="secondary"/>
  **Search-time processing**
  ```text
  Text → normalized comparison string
  Date → parsed date
  Number → original numeric value
  ```
  <icon name="arrow-down" color="secondary"/>
  **Search and filtering**
  ```text
  Exact / partial / fuzzy matching
  Numeric comparisons
  Date comparisons
  Enum matching
  ```
  <icon name="arrow-down" color="secondary"/>
  **Presentation**
  ```text
  Quillon Agro India Limited
  ₹25,00,000
  ```
</box>

**My conclusion:** Don't scale or statistically normalize any numerical values. Keep the original INR amounts intact. Apply only the minimal type conversion and comparison normalization needed for reliable searching.

This is simpler, preserves the source data, and makes the filtering logic much easier to understand and maintain.
````

```text
User · 10:47

for the text part we will use sqlite so while storing we will normalize it ther instead of here what do u think
```

```text
ChatGPT · 10:47

I agree with doing text normalization during ingestion into SQLite rather than repeatedly normalizing values every time a user searches.

However, I'd suggest **keeping the original text and storing normalized versions separately**.

### 1. Recommended SQLite structure

For example, instead of storing only the normalized company name:


Here:

- `name` retains the original company name.
- `name_normalized` stores its normalized search representation.
- `old_name` retains the original previous name.
- `old_name_normalized` stores its normalized representation.

### 2. Why separate columns?

Consider:

| Original value | Normalized value |
|---|---|
| Quillon Agro India Limited | quillon agro india limited |
| EVERLINE Foods Pvt Ltd | everline foods pvt ltd |
| Manthan  Logistics Pvt Ltd | manthan logistics pvt ltd |

We can search the normalized columns while displaying the original values.

This also gives us the flexibility to change our normalization strategy later without losing source information.

### 3. When should normalization happen?

I'd establish this pipeline:

<box border radius="lg" padding={3} align="center" gap={2}>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Original CSV**
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Data ingestion**
    <caption>Validate records and generate normalized text columns</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **SQLite database**
    <caption>Original values + normalized values</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    **Search query normalization**
    <caption>Apply the same normalization rules to user input</caption>
  </box>
  <icon name="arrow-down" color="secondary"/>
  <box border radius="md" padding={3} width="100%" align="center">
    **Search results**
    <caption>Matched against normalized data, displayed using original data</caption>
  </box>
</box>

### 4. One SQLite consideration

SQLite's built-in `LOWER()` and `NOCASE` behaviour is primarily ASCII-oriented. If we eventually want comprehensive Unicode case normalization, punctuation handling or accent-insensitive matching, we should handle that consistently in our ingestion and query-processing code.

Also, normalization alone doesn't provide fuzzy matching. It handles differences like casing and whitespace, while spelling mistakes will need a separate matching strategy.

### My recommendation

Use SQLite as the source of truth and normalize text at ingestion.

One additional thought: since we're planning partial searches, we should eventually evaluate SQLite FTS5. It provides full-text indexing, but its token-based matching is different from arbitrary substring matching, so we shouldn't assume it replaces every search requirement.

**Next, I'd like us to decide the SQLite schema and ingestion strategy before writing the search engine.** That will establish a clean foundation for everything else.
```

```text
User · 10:48

yes
```

```text
ChatGPT · 10:48

Let's finalize the database design first. Since the dataset has only 600 records, we don't need a complicated database architecture. **One main `companies` table in SQLite is enough for now.**

## 1. Proposed SQLite schema

We'll store both the original text and its normalized counterpart.


Why these choices?

| Column | SQLite type | Reason |
|---|---|---|
| company_number | TEXT | CIN is an identifier, not a number |
| name | TEXT | Original company name for display |
| name_normalized | TEXT | Consistent text searching |
| old_name | TEXT | Can be NULL |
| old_name_normalized | TEXT | Can be NULL |
| state | TEXT | Used for filtering |
| incorporated | TEXT | Store as `YYYY-MM-DD` for consistent date comparisons |
| status | TEXT | Used for filtering |
| paid_up_capital_inr | INTEGER | Supports numerical comparisons |

## 2. How normalization should work

Normalization happens during ingestion, before inserting records into SQLite.

For example:

<box border radius="lg" gap={3} padding={3}>
  **Original CSV value**

  `  MANthan   Logistics Private Limited `

  <row align="center" gap={2}>
    <icon name="arrow-down" color="secondary" size="lg"/>
    <text color="secondary" size="xs">NORMALIZATION</text>
  </row>
  **Stored normalized value**

  `manthan logistics private limited`
  <divider color="subtle"/>
  **What we keep in the database**

  | Column | Value |
  |---|---|
  | `name` | Original value |
  | `name_normalized` | Normalized value |
</box>

I'd initially use these normalization rules:

1. Remove leading and trailing whitespace.
2. Apply Unicode NFKC normalization.
3. Convert text to lowercase using Unicode-aware case folding.
4. Replace consecutive whitespace with a single space.
5. Preserve meaningful punctuation rather than blindly removing it.

The same normalization function must be used when processing a user's search query. Otherwise, the stored values and incoming queries might not match consistently.

## 3. Ingestion pipeline

Our data flow will look like this:

<box border radius="lg" padding={3} gap={2} align="center">
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    <icon name="file-spreadsheet" size="xl"/>
    **companies.csv**
    <caption>Original dataset</caption>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    <icon name="workflow" size="xl"/>
    **Ingestion script**
    <caption>Read, validate, parse and normalize</caption>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="surface-secondary" radius="md" padding={3} width="100%" align="center">
    <icon name="database" size="xl"/>
    **SQLite database**
    <caption>Original + normalized values</caption>
  </box>
  <icon name="arrow-down" color="secondary" size="lg"/>
  <box background="surface" border={{size:1,color:"#16A34A"}} radius="md" padding={3} width="100%" align="center">
    <icon name="search" size="xl"/>
    **Search and filtering layer**
    <caption>Uses normalized text and original structured values</caption>
  </box>
</box>

## 4. Indexes

We'll add indexes for fields frequently used in exact searches and filters.


One important detail: ordinary B-tree indexes won't efficiently support every substring query, such as `LIKE '%logistics%'`. We'll evaluate SQLite FTS5 or another approach when we implement the search layer.

## 5. Decisions for now

- Keep one table; don't split states and statuses into separate tables unnecessarily.
- Preserve duplicate company names.
- Never overwrite original names with normalized names.
- Don't use fuzzy matching during ingestion.
- Make ingestion repeatable, so running it again doesn't create duplicate records.
- Keep validation separate from insertion so malformed records can be reported.

---

**One thing before we start implementation:** what backend language are we using?

{@body const [backend,setBackend] = DIL.useState("Python")}
{@body const [framework,setFramework] = DIL.useState("FastAPI")}
<box border radius="lg" padding={3} gap={3}>
  **Backend**
  <radio-group direction="col" value={backend} onChange={v=>{setBackend(v);setFramework(v==="Python"?"FastAPI":v==="Java"?"Spring Boot":"Express");}}>
    <radio value="Python">Python</radio>
    <radio value="Java">Java</radio>
    <radio value="JavaScript / TypeScript">JavaScript / TypeScript</radio>
  </radio-group>
  <divider color="subtle"/>
  **Framework**
  <radio-group direction="col" value={framework} onChange={setFramework}>
    <radio value="FastAPI">FastAPI</radio>
    <radio value="Flask">Flask</radio>
    <radio value="Spring Boot">Spring Boot</radio>
    <radio value="Express">Express</radio>
    <radio value="Other / undecided">Other / undecided</radio>
  </radio-group>
  <button block onClick={()=>GenUI.issueNewTurn("Let's implement the SQLite ingestion pipeline using "+backend+" and "+framework+". Guide me step by step.")}>Continue</button>
</box>

We'll then build the ingestion script first, test it against the CSV, and only after that move to the search API.
```

```text
User · 10:52

in schema 
state shoud be enum we can present it as dropdown 
also status should be enum 

what u think
```

```text
ChatGPT · 10:52

Yes, both should be treated as **controlled-value fields**, especially because they'll become dropdown filters in the UI.

But there's one SQLite-specific detail: SQLite doesn't have a native `ENUM` data type like MySQL or PostgreSQL.

We can enforce allowed values using `CHECK` constraints.

## Updated schema


## Why I agree with this approach

- **Data consistency:** prevents accidental variations like `Maharashtra`, `maharashtra`, and `Maharastra`.
- **Better UI:** dropdown options can come from the same allowed-value definitions.
- **Reliable filtering:** users don't have to deal with inconsistent category values.
- **Validation:** invalid values are rejected at database level too.

## One architectural suggestion

Don't hardcode these options independently in three places (database, backend, frontend).

Keep a single source of truth in your backend configuration, and use it to:

1. Validate incoming CSV values.
2. Define database constraints during schema creation.
3. Expose available filter options through an API.
4. Populate frontend dropdowns.

For this dataset, `state` and `status` are good candidates for controlled values. We don't need separate lookup tables just for ten states and four statuses.

**One distinction:** these are categorical enums, not text-normalized fields. We should validate them against their canonical values rather than lowercase them and store the lowercase version.
```

```text
User · 10:54

yeah thisi s better this will surely make the ddl lengthy but it will block false entries
also while ingestion we may capitlaize first letter of state and status 2 in case of strike off to match
```

```text
ChatGPT · 10:54

Exactly. A slightly longer DDL is a worthwhile trade-off here. We're enforcing data integrity at the database level rather than relying entirely on the ingestion script.

And yes, we can canonicalize `state` and `status` during ingestion so that incoming values match our allowed values.

One small distinction: **don't simply capitalize the first letter of every word blindly.** Use an explicit mapping of accepted input values to canonical values.

For example:

| Incoming CSV value | Stored value |
|---|---|
| `maharashtra` | `Maharashtra` |
| `MAHARASHTRA` | `Maharashtra` |
| `west bengal` | `West Bengal` |
| `active` | `Active` |
| `strike off` | `Strike Off` |
| `under liquidation` | `Under Liquidation` |

### Suggested ingestion approach


Then:


This gives us three layers of protection:

1. **Ingestion:** converts recognized variations into canonical values.
2. **Backend validation:** rejects values outside the allowed set.
3. **SQLite constraints:** prevents invalid values from entering the database, even if another process bypasses the backend.

One more recommendation: keep invalid records in an ingestion error report with the original value and row number. Don't silently discard them.

That way, we preserve data quality without losing visibility into problems in the source CSV.
```

```text
User · 10:56

maintianing a map is expensive
maharashtra itself can have various combinations of lower and upper case so instead just tak value capitalize first letter of every word and lower all other
```

```text
ChatGPT · 10:56

Agreed. Maintaining a mapping for every possible capitalization variation is unnecessary.

We can use **Title Case normalization** during ingestion:


Examples:

| Input | Output |
|---|---|
| `maharashtra` | `Maharashtra` |
| `MAHARASHTRA` | `Maharashtra` |
| `mAhArAsHtRa` | `Maharashtra` |
| `west bengal` | `West Bengal` |
| `WEST BENGAL` | `West Bengal` |
| `strike off` | `Strike Off` |
| `UNDER LIQUIDATION` | `Under Liquidation` |

Then SQLite's `CHECK` constraints validate the canonicalized result.

**One caveat:** `.title()` is a formatting operation, not validation. For example, an invalid value like `unknown state` becomes `Unknown State`, but the database constraint will reject it.

So our ingestion flow becomes:

1. Trim whitespace.
2. Collapse consecutive spaces.
3. Convert to lowercase.
4. Apply title case.
5. Validate against allowed values.
6. Insert into SQLite.

This is simpler and avoids maintaining a capitalization map. Keep the original CSV value in the ingestion error report if validation fails.
```
