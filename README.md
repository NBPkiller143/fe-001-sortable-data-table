# FE-001 · Multi-Column Sortable Data Table

Standalone, reusable React + TypeScript + Tailwind CSS data table component built for **Creare Mind Assessment FE-001**.

## Features

- **Standalone Typed Module (`src/components/SortableDataTable`)**: Exportable generic component `<SortableDataTable<T> />` with strict TypeScript `ColumnDef<T>`, `SortDescriptor`, custom comparators, and controlled/uncontrolled sorting props.
- **Priority Multi-Column Sorting**:
  - Toggle **Multi-Sort Mode** or hold **Shift + Click** on column headers to stack multiple sort priorities (`1`, `2`, `3`, ...).
  - Deterministic stable sort cycles through `asc -> desc -> removed` with active sort pills in the toolbar.
- **Loading, Empty & Error States**:
  - Accessible skeleton rows (`aria-busy="true"`).
  - Empty state with contextual guidance and reset callback (`onEmptyAction`).
  - Inline error alert (`role="alert"`) with retry handler (`onRetry`).
- **Malformed Input & Edge-Case Resilience**:
  - Safely filters `null`/`undefined`/non-object array entries and keeps `NaN`, `null`, blank strings, and invalid date strings sorted last with **zero console errors**.
- **Dataset Reusability**:
  - Proven in the live prototype across two distinct schemas using synthetic data:
    1. **CloudPulse SaaS Billing Ledger** (`ClientSubscription`)
    2. **Verdant Logistics Warehouse Inventory** (`WarehouseSku`)
- **Accessibility & Keyboard Support**:
  - Semantic `<table>`, `scope="col"`, dynamic `aria-sort`, `<button>` column triggers for `Tab` + `Enter`/`Space`, and an `aria-live="polite"` status region announcing active sort changes.

## Project Structure

```text
src/
├── components/SortableDataTable/
│   ├── index.ts
│   ├── types.ts
│   ├── sortUtils.ts
│   ├── SortableDataTable.tsx
│   └── SortableDataTable.test.tsx
├── data/
│   └── mockDatasets.tsx
├── test/
│   └── setup.ts
├── App.tsx
└── main.tsx
```

## Quick Start & Verification

```bash
npm install
npm test        # Runs Vitest + React Testing Library suite
npm run build   # Runs tsc -b && vite build
npm run dev     # Starts local development preview
```

## Deliverables Included

- Source Code: `src/components/SortableDataTable/`
- Implementation Notes: [`IMPLEMENTATION_NOTES.md`](./IMPLEMENTATION_NOTES.md)
- Presentation Deck: [`deliverables/FE-001_Sortable_Data_Table_Nameet_Kumar_Behera.pptx`](./deliverables/FE-001_Sortable_Data_Table_Nameet_Kumar_Behera.pptx)
