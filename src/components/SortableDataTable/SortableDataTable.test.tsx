import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { SortableDataTable, type ColumnDef } from "./index";
import {
  SAAS_COLUMNS,
  SAAS_MALFORMED_EDGE_ROWS,
  SAAS_SUBSCRIPTIONS,
  WAREHOUSE_COLUMNS,
  WAREHOUSE_INVENTORY,
  type ClientSubscription,
} from "../../data/mockDatasets";

function getBodyCellTexts(columnIndex: number): string[] {
  const table = screen.getByRole("table");
  const tbody = within(table).getAllByRole("rowgroup")[1];
  const rows = within(tbody).getAllByRole("row");
  return rows.map((row) => within(row).getAllByRole("cell")[columnIndex].textContent ?? "");
}

describe("SortableDataTable (FE-001)", () => {
  it("supports multi-column sorting via Shift+Click with priority tie-breaking", async () => {
    const consoleErr = vi.spyOn(console, "error").mockImplementation(() => {});
    const user = userEvent.setup();

    render(
      <SortableDataTable
        columns={SAAS_COLUMNS}
        data={SAAS_SUBSCRIPTIONS}
        getRowKey={(r) => r.id}
        ariaLabel="SaaS billing table"
      />
    );

    // 1. Primary sort: Status ascending (Active -> Past Due -> Trial)
    await user.click(screen.getByRole("button", { name: /Status/i }));
    const firstHeader = screen.getByRole("columnheader", { name: /Status/i });
    expect(firstHeader).toHaveAttribute("aria-sort", "ascending");

    // 2. Secondary sort: Seats ascending via Shift+Click (keeps Active rows sorted by seats ascending)
    await user.keyboard("{Shift>}");
    await user.click(screen.getByRole("button", { name: /Seats/i }));
    await user.keyboard("{/Shift}");

    const statuses = getBodyCellTexts(3);
    expect(statuses[0]).toBe("Active");
    expect(statuses[statuses.length - 1]).toBe("Trial");

    // Active group has Cobalt Studio (12), Harborview (45), ApexGrid (60), Northwind (120), Meadowbrook (210)
    const activeAccounts = getBodyCellTexts(1).slice(0, 5);
    expect(activeAccounts).toEqual([
      "Cobalt Studio",
      "Harborview Retail",
      "ApexGrid Systems",
      "Northwind Analytics",
      "Meadowbrook Health",
    ]);

    expect(consoleErr).not.toHaveBeenCalled();
    consoleErr.mockRestore();
  });

  it("cycles single-column sort via keyboard activation (Enter / Space) and updates aria-sort", async () => {
    const user = userEvent.setup();

    render(
      <SortableDataTable
        columns={SAAS_COLUMNS}
        data={SAAS_SUBSCRIPTIONS}
        getRowKey={(r) => r.id}
        ariaLabel="SaaS keyboard table"
      />
    );

    const seatsBtn = screen.getByRole("button", { name: /Seats/i });
    const seatsHeader = screen.getByRole("columnheader", { name: /Seats/i });
    expect(seatsHeader).toHaveAttribute("aria-sort", "none");

    seatsBtn.focus();
    await user.keyboard("{Enter}");
    expect(seatsHeader).toHaveAttribute("aria-sort", "ascending");
    expect(getBodyCellTexts(4)[0]).toBe("8");

    await user.keyboard(" ");
    expect(seatsHeader).toHaveAttribute("aria-sort", "descending");
    expect(getBodyCellTexts(4)[0]).toBe("210");

    await user.keyboard("{Enter}");
    expect(seatsHeader).toHaveAttribute("aria-sort", "none");
  });

  it("renders loading skeletons, empty state CTA, and error state with retry callback", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn();
    const onEmptyAction = vi.fn();

    const { rerender } = render(
      <SortableDataTable
        columns={SAAS_COLUMNS}
        data={[]}
        getRowKey={(r) => r.id}
        ariaLabel="State demo table"
        isLoading
      />
    );
    expect(screen.getByLabelText(/State demo table loading/i)).toHaveAttribute("aria-busy", "true");

    rerender(
      <SortableDataTable
        columns={SAAS_COLUMNS}
        data={[]}
        getRowKey={(r) => r.id}
        ariaLabel="State demo table"
        emptyTitle="Nothing to display"
        emptyActionLabel="Reset view"
        onEmptyAction={onEmptyAction}
      />
    );
    expect(screen.getByText("Nothing to display")).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Reset view/i }));
    expect(onEmptyAction).toHaveBeenCalledTimes(1);

    rerender(
      <SortableDataTable
        columns={SAAS_COLUMNS}
        data={[]}
        getRowKey={(r) => r.id}
        ariaLabel="State demo table"
        error="Network timeout"
        onRetry={onRetry}
      />
    );
    expect(screen.getByRole("alert")).toHaveTextContent("Network timeout");
    await user.click(screen.getByRole("button", { name: /Retry request/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("handles null arrays, malformed rows, NaN numbers, and invalid dates with zero console errors", async () => {
    const consoleErr = vi.spyOn(console, "error").mockImplementation(() => {});
    const user = userEvent.setup();

    const mixedRows = [
      ...SAAS_SUBSCRIPTIONS,
      ...SAAS_MALFORMED_EDGE_ROWS,
      null as unknown as ClientSubscription,
      undefined as unknown as ClientSubscription,
    ];

    const { rerender } = render(
      <SortableDataTable
        columns={SAAS_COLUMNS}
        data={mixedRows}
        getRowKey={(r, i) => r?.id ?? `safe-${i}`}
        ariaLabel="Malformed protection table"
        multiSortMode
      />
    );

    // Malformed numeric / date entries always remain safely last
    await user.click(screen.getByRole("button", { name: /MRR/i }));
    expect(getBodyCellTexts(5).slice(-1)[0]).toBe("Invalid / N/A");

    // Also verifies null top-level data resolves cleanly to empty state
    rerender(
      <SortableDataTable
        columns={SAAS_COLUMNS}
        data={null}
        getRowKey={(_, i) => `empty-${i}`}
        ariaLabel="Malformed protection table"
      />
    );
    expect(screen.getByText("No records found")).toBeInTheDocument();
    expect(consoleErr).not.toHaveBeenCalled();
    consoleErr.mockRestore();
  });

  it("reuses the exact same standalone SortableDataTable component with an unrelated second dataset", async () => {
    const user = userEvent.setup();

    // Custom minimal schema check alongside WAREHOUSE_COLUMNS
    const minimalCols: ColumnDef<(typeof WAREHOUSE_INVENTORY)[number]>[] = WAREHOUSE_COLUMNS;

    render(
      <SortableDataTable
        columns={minimalCols}
        data={WAREHOUSE_INVENTORY}
        getRowKey={(r) => r.sku}
        ariaLabel="Warehouse inventory table"
        multiSortMode
      />
    );

    await user.click(screen.getByRole("button", { name: /Stock Qty/i }));
    const qtys = getBodyCellTexts(4);
    expect(qtys).toEqual(["28", "64", "95", "142", "190", "310"]);
  });
});
