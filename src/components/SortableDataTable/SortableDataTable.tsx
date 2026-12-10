import { useMemo, useState, type MouseEvent } from "react";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  Inbox,
  RefreshCw,
  X,
} from "lucide-react";
import {
  isMissingValue,
  multiSortRows,
  sanitizeRows,
  toggleSortDescriptor,
} from "./sortUtils";
import type { SortDescriptor, SortableDataTableProps } from "./types";

function getAriaSort(
  descriptor: SortDescriptor | undefined,
  sortable: boolean
): "ascending" | "descending" | "none" | undefined {
  if (!sortable) return undefined;
  if (!descriptor) return "none";
  return descriptor.direction === "asc" ? "ascending" : "descending";
}

function formatCellValue(value: unknown, missingValueText: string): string {
  if (value === null || value === undefined) return missingValueText;
  if (typeof value === "number" && !Number.isFinite(value)) return missingValueText;
  if (typeof value === "string" && value.trim() === "") return missingValueText;
  if (value instanceof Date) {
    return Number.isFinite(value.getTime()) ? value.toISOString().slice(0, 10) : missingValueText;
  }
  return String(value);
}

/**
 * Standalone, accessible, multi-column sortable data table.
 * Supports single and multi-column priority sorting, typed comparators,
 * controlled/uncontrolled state, loading skeletons, empty states, and error recovery.
 */
export function SortableDataTable<T extends Record<string, unknown>>({
  columns,
  data,
  getRowKey,
  ariaLabel,
  sortBy,
  defaultSortBy = [],
  onSortChange,
  multiSortMode = false,
  maxSortColumns = 4,
  isLoading = false,
  loadingRows = 5,
  error = null,
  onRetry,
  emptyTitle = "No records found",
  emptyDescription = "Try adjusting your search or filter criteria, or load sample records.",
  emptyActionLabel,
  onEmptyAction,
  caption,
  missingValueText = "—",
}: SortableDataTableProps<T>) {
  const [internalSort, setInternalSort] = useState<SortDescriptor[]>(defaultSortBy);
  const activeSort = sortBy ?? internalSort;

  const validRows = useMemo(() => sanitizeRows(data), [data]);
  const sortedRows = useMemo(
    () => multiSortRows(validRows, columns, activeSort),
    [validRows, columns, activeSort]
  );

  const columnLookup = useMemo(() => new Map(columns.map((col) => [col.id, col])), [columns]);

  const updateSort = (next: SortDescriptor[]) => {
    if (sortBy === undefined) {
      setInternalSort(next);
    }
    onSortChange?.(next);
  };

  const handleHeaderClick = (columnId: string, event: MouseEvent<HTMLButtonElement>) => {
    const appendMode = multiSortMode || event.shiftKey;
    updateSort(toggleSortDescriptor(activeSort, columnId, appendMode, maxSortColumns));
  };

  const handleRemoveSortKey = (columnId: string) => {
    updateSort(activeSort.filter((item) => item.columnId !== columnId));
  };

  const sortSummaryText = useMemo(() => {
    if (activeSort.length === 0) return "Table unsorted.";
    return (
      "Sorted by " +
      activeSort
        .map((desc, idx) => {
          const header = columnLookup.get(desc.columnId)?.header ?? desc.columnId;
          return `${idx + 1}. ${header} (${desc.direction === "asc" ? "ascending" : "descending"})`;
        })
        .join(", ")
    );
  }, [activeSort, columnLookup]);

  const alignClass = (align?: "left" | "center" | "right") => {
    if (align === "right") return "text-right justify-end";
    if (align === "center") return "text-center justify-center";
    return "text-left justify-start";
  };

  if (error) {
    return (
      <div
        role="alert"
        className="rounded-xl border border-rose-200 bg-rose-50/70 p-8 text-center shadow-sm"
      >
        <div className="mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <AlertTriangle className="h-5 w-5" aria-hidden="true" />
        </div>
        <h3 className="text-base font-semibold text-rose-950">Unable to load table data</h3>
        <p className="mx-auto mt-1 max-w-md text-sm text-rose-800">{error}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-rose-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Retry request
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
      {/* Live region announces multi-column sort updates for assistive technologies */}
      <div className="sr-only" aria-live="polite">
        {isLoading ? "Loading table rows" : sortSummaryText}
      </div>

      {/* Active Sort Stack Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50/80 px-4 py-2.5 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-medium text-slate-600">Active sort:</span>
          {activeSort.length === 0 ? (
            <span className="text-slate-500">
              None — click a column header ({multiSortMode ? "multi-sort ON" : "Shift+Click for multi-sort"})
            </span>
          ) : (
            activeSort.map((desc, idx) => {
              const col = columnLookup.get(desc.columnId);
              return (
                <span
                  key={desc.columnId}
                  className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 font-medium text-indigo-800"
                >
                  <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-[10px] font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{col?.header ?? desc.columnId}</span>
                  <span aria-hidden="true">{desc.direction === "asc" ? "↑" : "↓"}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveSortKey(desc.columnId)}
                    aria-label={`Remove sort on ${col?.header ?? desc.columnId}`}
                    className="ml-0.5 rounded-full p-0.5 text-indigo-600 transition hover:bg-indigo-200/70 hover:text-indigo-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              );
            })
          )}
        </div>

        {activeSort.length > 0 && (
          <button
            type="button"
            onClick={() => updateSort([])}
            className="font-medium text-slate-600 underline-offset-2 transition hover:text-slate-900 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
          >
            Clear all sorts
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="overflow-x-auto" aria-busy="true" aria-label={`${ariaLabel} loading`}>
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                {columns.map((col) => (
                  <th
                    key={col.id}
                    scope="col"
                    className={`px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-500 ${alignClass(col.align)}`}
                  >
                    {col.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {Array.from({ length: loadingRows }).map((_, rowIdx) => (
                <tr key={`skeleton-${rowIdx}`} className="animate-pulse">
                  {columns.map((col) => (
                    <td key={col.id} className="px-4 py-3.5">
                      <div className="h-4 w-3/4 rounded bg-slate-200" />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : sortedRows.length === 0 ? (
        <div className="px-6 py-12 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="text-base font-semibold text-slate-900">{emptyTitle}</h3>
          <p className="mx-auto mt-1 max-w-md text-sm text-slate-500">{emptyDescription}</p>
          {emptyActionLabel && onEmptyAction && (
            <button
              type="button"
              onClick={onEmptyAction}
              className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600"
            >
              {emptyActionLabel}
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-sm" aria-label={ariaLabel}>
            {caption && <caption className="sr-only">{caption}</caption>}
            <thead className="bg-slate-50">
              <tr>
                {columns.map((col) => {
                  const sortable = col.sortable !== false;
                  const sortIndex = activeSort.findIndex((s) => s.columnId === col.id);
                  const descriptor = sortIndex >= 0 ? activeSort[sortIndex] : undefined;

                  return (
                    <th
                      key={col.id}
                      scope="col"
                      aria-sort={getAriaSort(descriptor, sortable)}
                      className={`whitespace-nowrap px-4 py-3 text-xs font-semibold uppercase tracking-wider text-slate-600 ${col.widthClassName ?? ""} ${alignClass(col.align)}`}
                    >
                      {sortable ? (
                        <button
                          type="button"
                          onClick={(e) => handleHeaderClick(col.id, e)}
                          className={`group inline-flex w-full items-center gap-1.5 rounded px-1 py-0.5 font-semibold transition hover:text-slate-950 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-600 ${alignClass(col.align)}`}
                        >
                          <span>{col.header}</span>
                          <span className="inline-flex items-center gap-1">
                            {descriptor ? (
                              descriptor.direction === "asc" ? (
                                <ArrowUp className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                              ) : (
                                <ArrowDown className="h-3.5 w-3.5 text-indigo-600" aria-hidden="true" />
                              )
                            ) : (
                              <ArrowUpDown
                                className="h-3.5 w-3.5 text-slate-400 opacity-70 transition group-hover:opacity-100"
                                aria-hidden="true"
                              />
                            )}
                            {descriptor && activeSort.length > 1 && (
                              <span
                                className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-indigo-600 px-1 text-[10px] font-bold text-white"
                                title={`Sort priority ${sortIndex + 1}`}
                              >
                                {sortIndex + 1}
                              </span>
                            )}
                          </span>
                        </button>
                      ) : (
                        <span>{col.header}</span>
                      )}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 bg-white">
              {sortedRows.map((row, rowIndex) => (
                <tr
                  key={getRowKey(row, rowIndex)}
                  className="transition-colors hover:bg-indigo-50/30"
                >
                  {columns.map((col) => {
                    const rawValue = col.accessor(row);
                    const isMissing = isMissingValue(rawValue, col.sortType ?? "string");

                    return (
                      <td
                        key={col.id}
                        className={`whitespace-nowrap px-4 py-3 ${
                          col.align === "right"
                            ? "text-right font-mono tabular-nums"
                            : col.align === "center"
                              ? "text-center"
                              : "text-left"
                        } ${isMissing && !col.cell ? "text-slate-400 italic" : "text-slate-700"}`}
                      >
                        {col.cell ? col.cell(rawValue, row) : formatCellValue(rawValue, missingValueText)}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
