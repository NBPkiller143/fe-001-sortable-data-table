import { useMemo, useState } from "react";
import { Database, Layers, Search, ShieldAlert, Sparkles } from "lucide-react";
import { SortableDataTable, type SortDescriptor } from "./components/SortableDataTable";
import {
  SAAS_COLUMNS,
  SAAS_MALFORMED_EDGE_ROWS,
  SAAS_SUBSCRIPTIONS,
  WAREHOUSE_COLUMNS,
  WAREHOUSE_INVENTORY,
} from "./data/mockDatasets";

type DatasetId = "saas" | "warehouse";
type UiMode = "normal" | "loading" | "empty" | "error" | "edge";

export function App() {
  const [datasetId, setDatasetId] = useState<DatasetId>("saas");
  const [uiMode, setUiMode] = useState<UiMode>("normal");
  const [multiSortMode, setMultiSortMode] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>("");

  const [saasSort, setSaasSort] = useState<SortDescriptor[]>([
    { columnId: "plan", direction: "desc" },
    { columnId: "mrrUsd", direction: "desc" },
  ]);

  const [warehouseSort, setWarehouseSort] = useState<SortDescriptor[]>([
    { columnId: "warehouse", direction: "asc" },
    { columnId: "stockQty", direction: "asc" },
  ]);

  const filteredSaas = useMemo(() => {
    if (uiMode === "empty") return [];
    const base =
      uiMode === "edge"
        ? [...SAAS_SUBSCRIPTIONS, ...SAAS_MALFORMED_EDGE_ROWS, null as unknown as (typeof SAAS_SUBSCRIPTIONS)[number]]
        : SAAS_SUBSCRIPTIONS;

    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter((row) => {
      if (!row) return false;
      return (
        row.accountName.toLowerCase().includes(q) ||
        row.plan.toLowerCase().includes(q) ||
        row.status.toLowerCase().includes(q) ||
        row.id.toLowerCase().includes(q)
      );
    });
  }, [uiMode, searchQuery]);

  const filteredWarehouse = useMemo(() => {
    if (uiMode === "empty") return [];
    const base = WAREHOUSE_INVENTORY;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (row) =>
        row.itemName.toLowerCase().includes(q) ||
        row.category.toLowerCase().includes(q) ||
        row.warehouse.toLowerCase().includes(q) ||
        row.sku.toLowerCase().includes(q)
    );
  }, [uiMode, searchQuery]);

  const visibleCount = datasetId === "saas" ? filteredSaas.filter(Boolean).length : filteredWarehouse.length;
  const activeSortCount = datasetId === "saas" ? saasSort.length : warehouseSort.length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              ASSESSMENT FE-001 · STANDALONE REUSABLE PROTOTYPE
            </div>
            <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
              Multi-Column Sortable Data Table
            </h1>
            <p className="mt-1 text-sm text-slate-600">
              Reusable typed React + TypeScript table component supporting priority multi-column sorting, edge-safe comparators, loading skeletons, empty states, and error recovery.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setDatasetId("saas");
                setSearchQuery("");
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                datasetId === "saas"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Database className="h-4 w-4" aria-hidden="true" />
              Dataset 1: SaaS Billing
            </button>
            <button
              type="button"
              onClick={() => {
                setDatasetId("warehouse");
                setSearchQuery("");
                if (uiMode === "edge") setUiMode("normal");
              }}
              className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                datasetId === "warehouse"
                  ? "bg-slate-900 text-white shadow-sm"
                  : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              <Layers className="h-4 w-4" aria-hidden="true" />
              Dataset 2: Warehouse Inventory
            </button>
          </div>
        </header>

        {/* KPI Cards */}
        <section className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Dataset Schema</div>
            <div className="mt-1 text-base font-semibold text-slate-900">
              {datasetId === "saas" ? "CloudPulse Billing" : "Verdant Inventory"}
            </div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Valid Visible Rows</div>
            <div className="mt-1 text-base font-semibold text-slate-900">{visibleCount}</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Active Sort Stack</div>
            <div className="mt-1 text-base font-semibold text-indigo-700">{activeSortCount} column(s)</div>
          </div>
          <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="text-xs font-medium text-slate-500">Simulated UI State</div>
            <div className="mt-1 text-base font-semibold capitalize text-slate-900">{uiMode}</div>
          </div>
        </section>

        {/* Controls Bar */}
        <section className="mb-4 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <label className="relative flex-1 min-w-[220px] max-w-sm">
              <span className="sr-only">Search rows</span>
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={
                  datasetId === "saas"
                    ? "Filter accounts, plans, or statuses..."
                    : "Filter SKU, component, or warehouse..."
                }
                className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              />
            </label>

            <button
              type="button"
              aria-pressed={multiSortMode}
              onClick={() => setMultiSortMode((prev) => !prev)}
              className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                multiSortMode
                  ? "border-indigo-300 bg-indigo-50 text-indigo-800"
                  : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
              }`}
            >
              Multi-Sort Mode: {multiSortMode ? "ON" : "OFF (Shift+Click)"}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500">Simulate State:</span>
            {(["normal", "loading", "empty", "error", "edge"] as UiMode[]).map((mode) => {
              if (mode === "edge" && datasetId !== "saas") return null;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setUiMode(mode)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-medium capitalize transition ${
                    uiMode === mode
                      ? mode === "error"
                        ? "bg-rose-600 text-white"
                        : "bg-indigo-600 text-white"
                      : "border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {mode === "edge" ? "Malformed / Null" : mode}
                </button>
              );
            })}
          </div>
        </section>

        {uiMode === "edge" && (
          <div className="mb-4 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <div>
              <strong>Edge Input Protection Active:</strong> Injected a <code>null</code> array element and a row with{" "}
              <code>NaN</code> seats, <code>null</code> MRR, and an invalid date string. Invalid entries sort safely to the bottom with zero console errors.
            </div>
          </div>
        )}

        {/* Standalone Reusable Component */}
        {datasetId === "saas" ? (
          <SortableDataTable
            columns={SAAS_COLUMNS}
            data={filteredSaas}
            getRowKey={(row, idx) => row?.id ?? `row-${idx}`}
            ariaLabel="CloudPulse SaaS client billing table"
            caption="Synthetic SaaS client subscriptions with multi-column sorting"
            sortBy={saasSort}
            onSortChange={setSaasSort}
            multiSortMode={multiSortMode}
            isLoading={uiMode === "loading"}
            error={
              uiMode === "error"
                ? "Simulated API timeout (HTTP 504) while fetching CloudPulse billing records."
                : null
            }
            onRetry={() => setUiMode("normal")}
            emptyTitle={searchQuery ? "No matching client accounts" : "No client billing records"}
            emptyDescription={
              searchQuery
                ? `No subscriptions matched "${searchQuery}". Try clearing your search filter.`
                : "This dataset is currently empty. Switch back to Normal state to load synthetic SaaS records."
            }
            emptyActionLabel={searchQuery || uiMode === "empty" ? "Reset view" : undefined}
            onEmptyAction={() => {
              setSearchQuery("");
              setUiMode("normal");
            }}
          />
        ) : (
          <SortableDataTable
            columns={WAREHOUSE_COLUMNS}
            data={filteredWarehouse}
            getRowKey={(row, idx) => row?.sku ?? `sku-${idx}`}
            ariaLabel="Verdant warehouse inventory table"
            caption="Synthetic warehouse inventory demonstrating second dataset reuse"
            sortBy={warehouseSort}
            onSortChange={setWarehouseSort}
            multiSortMode={multiSortMode}
            isLoading={uiMode === "loading"}
            error={
              uiMode === "error"
                ? "Simulated warehouse sync error while loading Verdant Logistics stock."
                : null
            }
            onRetry={() => setUiMode("normal")}
            emptyTitle={searchQuery ? "No matching inventory SKUs" : "Warehouse inventory is empty"}
            emptyDescription={
              searchQuery
                ? `No SKUs matched "${searchQuery}". Try another keyword or clear your filter.`
                : "No inventory records available in this view."
            }
            emptyActionLabel={searchQuery || uiMode === "empty" ? "Reset view" : undefined}
            onEmptyAction={() => {
              setSearchQuery("");
              setUiMode("normal");
            }}
          />
        )}

        <footer className="mt-6 flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-500 sm:flex-row">
          <div>
            Keyboard navigation: <strong>Tab</strong> to column header button → <strong>Enter / Space</strong> to cycle ascending, descending, and unsorted.
          </div>
          <div>Built by Nameet Kumar Behera · Creare Mind FE-001</div>
        </footer>
      </div>
    </div>
  );
}

export default App;
