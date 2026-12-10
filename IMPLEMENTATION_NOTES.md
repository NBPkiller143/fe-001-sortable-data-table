# Implementation Notes — FE-001: Sortable Data Table

- **Candidate:** Nameet Kumar Behera (`Intern ID: #12811091`, `Offer ID: CM-OFR-69CBDB`)
- **Domain:** Frontend Development Intern
- **Deliverable Repository Scope:** Standalone Reusable React + TypeScript Multi-Column Sortable Data Table

---

## 1. Approach & Architecture

The objective of Assessment **FE-001** is to deliver a standalone, reusable **multi-column sortable data table** prototype for a simulated business environment using synthetic data only, handling loading, empty, error, and invalid-input edge cases cleanly with full accessibility.

To keep business logic pure, testable, and completely decoupled from UI rendering, the module in `src/components/SortableDataTable/` is split into four focused files:

1. **`types.ts`** — Exports strict generic TypeScript contracts:
   - `ColumnDef<T>`: Defines `id`, `header`, `accessor`, optional `sortType` (`"string" | "number" | "date" | "boolean"`), optional custom `sortComparator(a, b)`, optional `cell` renderer, `sortable`, `align`, and `widthClassName`.
   - `SortDescriptor`: `{ columnId: string; direction: "asc" | "desc" }`.
   - `SortableDataTableProps<T>`: Supports controlled (`sortBy` + `onSortChange`) and uncontrolled (`defaultSortBy`) sorting, `multiSortMode`, `maxSortColumns`, `isLoading`, `loadingRows`, `error`, `onRetry`, customizable empty states, and `missingValueText`.
2. **`sortUtils.ts`** — Pure, side-effect-free sorting and validation utilities:
   - `sanitizeRows()`: Guards against `null`, `undefined`, or non-object rows in raw `data` arrays.
   - `isMissingValue()` & `compareTypedValues()`: Correctly compares strings (natural numeric `localeCompare`), finite numbers, parsed dates, and booleans while forcing `null`, `undefined`, blank strings, `NaN`, and invalid date strings to sort **last** regardless of ascending/descending direction.
   - `multiSortRows()`: Evaluates the `SortDescriptor[]` stack from highest priority (`0`) to lowest priority and breaks ties by original row index for 100% deterministic stability.
   - `toggleSortDescriptor()`: Handles single-column replacement vs. additive multi-column stacking (`none -> asc -> desc -> removed`).
3. **`SortableDataTable.tsx`** — Accessible React presentation layer rendering:
   - Semantic `<table>`, `<th scope="col" aria-sort="...">`, and `<button>` column triggers.
   - Priority badge pills (`1`, `2`, ...) in column headers plus an active sort bar with individual remove buttons and **Clear all sorts**.
   - Screen-reader `aria-live="polite"` announcement region describing active multi-column sort priority.
   - Dedicated accessible **Loading** (`aria-busy="true"` skeleton rows), **Empty** (guidance + optional reset CTA), and **Error** (`role="alert"` + Retry button) states.
4. **`index.ts`** — Barrel export allowing drop-in reuse across any React + TypeScript application.

---

## 2. Three-Day Execution Summary

- **Day 1 (API & Synthetic Data Modeling):** Designed `SortableDataTableProps<T>` and created synthetic datasets (`ClientSubscription` & `WarehouseSku`) with custom business comparators (plan tiers `Starter < Growth < Enterprise`).
- **Day 2 (Implementation & Accessibility):** Implemented `sortUtils.ts`, header keyboard interaction (`Tab`, `Enter`, `Space`, and `Shift+Click`), multi-sort toggle mode, missing-value edge protection, loading skeletons, empty state, and error alert UI.
- **Day 3 (Testing, Reusability & Verification):** Verified schema-agnostic reuse across both datasets, keyboard cycles, malformed input resilience, and zero console errors via Vitest + React Testing Library and `tsc -b && vite build`.

---

## 3. Tools & Stack

- **React 18** + **TypeScript 5.7** (`strict: true`, `noUnusedLocals`, `noUnusedParameters`)
- **Tailwind CSS 3.4** for responsive layout, tabular numerals (`tabular-nums`), and accessible focus rings
- **Lucide React** icons for sort direction, alert, retry, and empty states
- **Vitest 2.1** + **React Testing Library** + **jsdom** for unit/integration and accessibility verification
- **Vite 5.4** for production bundling

---

## 4. Reusability Example (Swapping a Second Dataset)

Swapping from **CloudPulse SaaS Billing** to **Verdant Logistics Inventory** requires zero changes to `SortableDataTable`:

```tsx
<SortableDataTable
  columns={WAREHOUSE_COLUMNS}
  data={filteredWarehouse}
  getRowKey={(row) => row.sku}
  ariaLabel="Verdant warehouse inventory table"
  sortBy={warehouseSort}
  onSortChange={setWarehouseSort}
  multiSortMode={multiSortMode}
/>
```

---

## 5. Verification Results

- **Automated Test Suite (`npm test`):** `1 passed (1)` test file (`src/components/SortableDataTable/SortableDataTable.test.tsx`), **`5 passed (5)`** tests covering:
  1. Multi-column `Shift+Click` sorting with priority tie-breaking (`Status` -> `Seats`)
  2. Keyboard sorting (`Enter` / `Space`) cycling `aria-sort` (`none` -> `ascending` -> `descending` -> `none`)
  3. Loading skeleton (`aria-busy="true"`), Empty state CTA, and Error state Retry callback
  4. `null` arrays, malformed rows, `NaN` numeric metrics, and invalid date strings with **zero `console.error` calls**
  5. Second-dataset reuse (`WAREHOUSE_COLUMNS` + `WAREHOUSE_INVENTORY`)
- **Type Check & Production Build (`npm run build`):** `tsc -b && vite build` passed cleanly (`1585` modules transformed, built in `5.28s`).
