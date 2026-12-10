import type { ReactNode } from "react";

export type SortDirection = "asc" | "desc";

export interface SortDescriptor {
  columnId: string;
  direction: SortDirection;
}

export type SortValueType = "string" | "number" | "date" | "boolean";

export interface ColumnDef<T extends Record<string, unknown>> {
  /** Unique identifier matching a property or virtual key for this column. */
  id: string;
  /** Visible column header text. */
  header: string;
  /** Function extracting the raw cell/sort value from a row. */
  accessor: (row: T) => unknown;
  /** Optional custom cell renderer; defaults to formatted string/placeholder. */
  cell?: (value: unknown, row: T) => ReactNode;
  /** Enable sorting on this column (default: true). */
  sortable?: boolean;
  /** Data type used by the built-in comparator (default: "string"). */
  sortType?: SortValueType;
  /** Optional custom comparator for domain-specific ordering (e.g. plan tiers). */
  sortComparator?: (a: T, b: T) => number;
  /** Horizontal alignment for headers and cells. */
  align?: "left" | "center" | "right";
  /** Optional Tailwind min-width / width class. */
  widthClassName?: string;
}

export interface SortableDataTableProps<T extends Record<string, unknown>> {
  /** Column schema definitions. */
  columns: ColumnDef<T>[];
  /** Row records to display; malformed/null entries are safely ignored. */
  data: T[] | null | undefined;
  /** Stable unique key extractor per row. */
  getRowKey: (row: T, index: number) => string;
  /** Accessible label for the table element. */
  ariaLabel: string;
  /** Controlled active sort stack; omit for internal uncontrolled state. */
  sortBy?: SortDescriptor[];
  /** Initial sort stack when uncontrolled. */
  defaultSortBy?: SortDescriptor[];
  /** Callback fired when active sort descriptors change. */
  onSortChange?: (nextSort: SortDescriptor[]) => void;
  /** When true, plain clicks append/cycle sorts instead of replacing single sort. */
  multiSortMode?: boolean;
  /** Maximum number of simultaneous sort columns (default: 4). */
  maxSortColumns?: number;
  /** Loading state displaying accessible skeleton rows. */
  isLoading?: boolean;
  /** Number of skeleton rows while loading (default: 5). */
  loadingRows?: number;
  /** Error message; displays accessible error banner when non-empty. */
  error?: string | null;
  /** Retry handler rendered in the error state. */
  onRetry?: () => void;
  /** Empty state heading when data resolves to 0 valid rows. */
  emptyTitle?: string;
  /** Empty state supporting guidance. */
  emptyDescription?: string;
  /** Optional button label shown inside empty state (e.g. "Reset filters"). */
  emptyActionLabel?: string;
  /** Callback invoked when the empty-state action button is clicked. */
  onEmptyAction?: () => void;
  /** Optional caption rendered above the table header bar. */
  caption?: string;
  /** Placeholder shown when a cell value is null, undefined, or invalid. */
  missingValueText?: string;
}
