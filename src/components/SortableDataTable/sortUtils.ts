import type { ColumnDef, SortDescriptor, SortValueType } from "./types";

const MISSING_NUMBER = Number.NEGATIVE_INFINITY;

/** Determine whether a value is missing, blank, or non-finite. */
export function isMissingValue(value: unknown, sortType: SortValueType = "string"): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "string" && value.trim() === "") return true;
  if (sortType === "number") {
    const num = typeof value === "number" ? value : Number(value);
    return !Number.isFinite(num);
  }
  if (sortType === "date") {
    const ms = value instanceof Date ? value.getTime() : Date.parse(String(value));
    return !Number.isFinite(ms);
  }
  return false;
}

/** Compare two raw cell values of a given type, always keeping missing values last. */
export function compareTypedValues(
  a: unknown,
  b: unknown,
  sortType: SortValueType = "string",
  direction: "asc" | "desc" = "asc"
): number {
  const aMissing = isMissingValue(a, sortType);
  const bMissing = isMissingValue(b, sortType);

  if (aMissing && bMissing) return 0;
  if (aMissing) return 1;
  if (bMissing) return -1;

  let base = 0;

  switch (sortType) {
    case "number": {
      const numA = typeof a === "number" ? a : Number(a);
      const numB = typeof b === "number" ? b : Number(b);
      base = (Number.isFinite(numA) ? numA : MISSING_NUMBER) - (Number.isFinite(numB) ? numB : MISSING_NUMBER);
      break;
    }
    case "date": {
      const msA = a instanceof Date ? a.getTime() : Date.parse(String(a));
      const msB = b instanceof Date ? b.getTime() : Date.parse(String(b));
      base = msA - msB;
      break;
    }
    case "boolean": {
      base = Number(Boolean(a)) - Number(Boolean(b));
      break;
    }
    case "string":
    default: {
      base = String(a).localeCompare(String(b), undefined, {
        numeric: true,
        sensitivity: "base",
      });
      break;
    }
  }

  return direction === "asc" ? base : -base;
}

/** Filter null/non-object entries safely so malformed datasets never throw. */
export function sanitizeRows<T extends Record<string, unknown>>(rows: T[] | null | undefined): T[] {
  if (!Array.isArray(rows)) return [];
  return rows.filter((row): row is T => Boolean(row) && typeof row === "object" && !Array.isArray(row));
}

/**
 * Stably sort rows using an ordered stack of SortDescriptors.
 * Priority is evaluated left-to-right; original index breaks final ties.
 */
export function multiSortRows<T extends Record<string, unknown>>(
  rows: T[],
  columns: ColumnDef<T>[],
  sortBy: SortDescriptor[]
): T[] {
  if (rows.length <= 1 || sortBy.length === 0) {
    return rows;
  }

  const columnMap = new Map(columns.map((col) => [col.id, col]));
  const activeDescriptors = sortBy.filter((desc) => {
    const col = columnMap.get(desc.columnId);
    return col && col.sortable !== false;
  });

  if (activeDescriptors.length === 0) {
    return rows;
  }

  return rows
    .map((row, index) => ({ row, index }))
    .sort((left, right) => {
      for (const desc of activeDescriptors) {
        const col = columnMap.get(desc.columnId);
        if (!col) continue;

        let cmp = 0;
        if (col.sortComparator) {
          cmp = col.sortComparator(left.row, right.row);
          if (desc.direction === "desc") cmp = -cmp;
        } else {
          const valA = col.accessor(left.row);
          const valB = col.accessor(right.row);
          cmp = compareTypedValues(valA, valB, col.sortType ?? "string", desc.direction);
        }

        if (cmp !== 0) {
          return cmp;
        }
      }
      return left.index - right.index;
    })
    .map((entry) => entry.row);
}

/**
 * Toggle a column in the active SortDescriptor stack.
 * Cycles any clicked column through: none -> asc -> desc -> removed.
 * When appendMode is false, replaces other active sorts unless toggling the single active column.
 */
export function toggleSortDescriptor(
  current: SortDescriptor[],
  columnId: string,
  appendMode: boolean,
  maxSortColumns = 4
): SortDescriptor[] {
  const existingIdx = current.findIndex((item) => item.columnId === columnId);

  if (!appendMode) {
    if (existingIdx === -1 || current.length > 1) {
      return [{ columnId, direction: "asc" }];
    }
    return current[0].direction === "asc"
      ? [{ columnId, direction: "desc" }]
      : [];
  }

  if (existingIdx === -1) {
    const next = [...current, { columnId, direction: "asc" as const }];
    return next.length > maxSortColumns ? next.slice(next.length - maxSortColumns) : next;
  }

  const existing = current[existingIdx];
  if (existing.direction === "asc") {
    return current.map((item, idx) =>
      idx === existingIdx ? { ...item, direction: "desc" as const } : item
    );
  }

  return current.filter((_, idx) => idx !== existingIdx);
}
