import type { ColumnDef } from "../components/SortableDataTable";

export interface ClientSubscription extends Record<string, unknown> {
  id: string;
  accountName: string;
  plan: "Starter" | "Growth" | "Enterprise";
  status: "Active" | "Trial" | "Past Due";
  seats: number | null;
  mrrUsd: number | null;
  slaUptimePct: number | null;
  renewalDate: string | null;
}

export interface WarehouseSku extends Record<string, unknown> {
  sku: string;
  itemName: string;
  category: "Sensors" | "Enclosures" | "Power" | "Optics";
  warehouse: "Bengaluru-A" | "Pune-B" | "Hyderabad-C";
  stockQty: number | null;
  unitPriceUsd: number | null;
  leadDays: number | null;
  lastRestocked: string | null;
}

const PLAN_RANK: Record<string, number> = {
  Starter: 1,
  Growth: 2,
  Enterprise: 3,
};

export const SAAS_SUBSCRIPTIONS: ClientSubscription[] = [
  {
    id: "CP-101",
    accountName: "Northwind Analytics",
    plan: "Enterprise",
    status: "Active",
    seats: 120,
    mrrUsd: 2400,
    slaUptimePct: 99.98,
    renewalDate: "2026-12-20",
  },
  {
    id: "CP-102",
    accountName: "Harborview Retail",
    plan: "Growth",
    status: "Active",
    seats: 45,
    mrrUsd: 890,
    slaUptimePct: 99.91,
    renewalDate: "2026-12-15",
  },
  {
    id: "CP-103",
    accountName: "Bluebell Logistics",
    plan: "Enterprise",
    status: "Past Due",
    seats: 85,
    mrrUsd: 1950,
    slaUptimePct: 99.84,
    renewalDate: "2026-12-05",
  },
  {
    id: "CP-104",
    accountName: "Kestrel BioLabs",
    plan: "Growth",
    status: "Trial",
    seats: 18,
    mrrUsd: 420,
    slaUptimePct: 99.95,
    renewalDate: "2026-12-28",
  },
  {
    id: "CP-105",
    accountName: "Cobalt Studio",
    plan: "Starter",
    status: "Active",
    seats: 12,
    mrrUsd: 190,
    slaUptimePct: 99.72,
    renewalDate: "2027-01-04",
  },
  {
    id: "CP-106",
    accountName: "ApexGrid Systems",
    plan: "Growth",
    status: "Active",
    seats: 60,
    mrrUsd: 1120,
    slaUptimePct: 99.94,
    renewalDate: "2026-12-18",
  },
  {
    id: "CP-107",
    accountName: "Meadowbrook Health",
    plan: "Enterprise",
    status: "Active",
    seats: 210,
    mrrUsd: 4100,
    slaUptimePct: 99.99,
    renewalDate: "2027-01-12",
  },
  {
    id: "CP-108",
    accountName: "Riverbend Media",
    plan: "Starter",
    status: "Past Due",
    seats: 8,
    mrrUsd: 140,
    slaUptimePct: 99.65,
    renewalDate: "2026-12-03",
  },
];

export const SAAS_MALFORMED_EDGE_ROWS: ClientSubscription[] = [
  {
    id: "CP-901",
    accountName: "Unverified Sandbox Tenant",
    plan: "Starter",
    status: "Trial",
    seats: Number.NaN,
    mrrUsd: null,
    slaUptimePct: null,
    renewalDate: "invalid-date-string",
  },
];

export const SAAS_COLUMNS: ColumnDef<ClientSubscription>[] = [
  {
    id: "id",
    header: "ID",
    accessor: (r) => r.id,
    sortType: "string",
    cell: (v) => <span className="font-mono text-xs font-medium text-slate-600">{String(v ?? "—")}</span>,
  },
  {
    id: "accountName",
    header: "Client Account",
    accessor: (r) => r.accountName,
    sortType: "string",
    cell: (v) => <span className="font-medium text-slate-900">{String(v ?? "—")}</span>,
  },
  {
    id: "plan",
    header: "Plan Tier",
    accessor: (r) => r.plan,
    sortComparator: (a, b) => (PLAN_RANK[a.plan] ?? 0) - (PLAN_RANK[b.plan] ?? 0),
    cell: (v) => {
      const plan = String(v ?? "—");
      const badge =
        plan === "Enterprise"
          ? "bg-indigo-100 text-indigo-800 border-indigo-200"
          : plan === "Growth"
            ? "bg-sky-100 text-sky-800 border-sky-200"
            : "bg-slate-100 text-slate-700 border-slate-200";
      return <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-xs font-medium ${badge}`}>{plan}</span>;
    },
  },
  {
    id: "status",
    header: "Status",
    accessor: (r) => r.status,
    sortType: "string",
    cell: (v) => {
      const status = String(v ?? "—");
      const dot =
        status === "Active"
          ? "bg-emerald-500"
          : status === "Trial"
            ? "bg-amber-500"
            : "bg-rose-500";
      return (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
          <span className={`h-2 w-2 rounded-full ${dot}`} />
          {status}
        </span>
      );
    },
  },
  {
    id: "seats",
    header: "Seats",
    accessor: (r) => r.seats,
    sortType: "number",
    align: "right",
  },
  {
    id: "mrrUsd",
    header: "MRR ($)",
    accessor: (r) => r.mrrUsd,
    sortType: "number",
    align: "right",
    cell: (v) =>
      typeof v === "number" && Number.isFinite(v) ? (
        <span className="font-medium text-slate-900">${v.toLocaleString("en-US")}</span>
      ) : (
        <span className="italic text-slate-400">Invalid / N/A</span>
      ),
  },
  {
    id: "slaUptimePct",
    header: "SLA Uptime",
    accessor: (r) => r.slaUptimePct,
    sortType: "number",
    align: "right",
    cell: (v) =>
      typeof v === "number" && Number.isFinite(v) ? `${v.toFixed(2)}%` : <span className="italic text-slate-400">—</span>,
  },
  {
    id: "renewalDate",
    header: "Renewal Date",
    accessor: (r) => r.renewalDate,
    sortType: "date",
    cell: (v) => {
      if (typeof v !== "string" || !Number.isFinite(Date.parse(v))) {
        return <span className="italic text-slate-400">Invalid date</span>;
      }
      return <span className="font-mono text-xs text-slate-600">{v}</span>;
    },
  },
];

export const WAREHOUSE_INVENTORY: WarehouseSku[] = [
  {
    sku: "VL-401",
    itemName: "LiDAR Proximity Module v2",
    category: "Sensors",
    warehouse: "Bengaluru-A",
    stockQty: 142,
    unitPriceUsd: 88,
    leadDays: 5,
    lastRestocked: "2026-12-01",
  },
  {
    sku: "VL-402",
    itemName: "IP67 Aluminum Housing",
    category: "Enclosures",
    warehouse: "Pune-B",
    stockQty: 310,
    unitPriceUsd: 24,
    leadDays: 3,
    lastRestocked: "2026-12-06",
  },
  {
    sku: "VL-403",
    itemName: "24V Industrial Buck Module",
    category: "Power",
    warehouse: "Bengaluru-A",
    stockQty: 64,
    unitPriceUsd: 35,
    leadDays: 9,
    lastRestocked: "2026-11-22",
  },
  {
    sku: "VL-404",
    itemName: "Wide-Angle IR Lens Kit",
    category: "Optics",
    warehouse: "Hyderabad-C",
    stockQty: 28,
    unitPriceUsd: 112,
    leadDays: 12,
    lastRestocked: "2026-11-18",
  },
  {
    sku: "VL-405",
    itemName: "Thermal Array Sensor 16x12",
    category: "Sensors",
    warehouse: "Pune-B",
    stockQty: 95,
    unitPriceUsd: 64,
    leadDays: 7,
    lastRestocked: "2026-12-04",
  },
  {
    sku: "VL-406",
    itemName: "PoE+ DIN Rail Injector",
    category: "Power",
    warehouse: "Hyderabad-C",
    stockQty: 190,
    unitPriceUsd: 49,
    leadDays: 4,
    lastRestocked: "2026-12-08",
  },
];

export const WAREHOUSE_COLUMNS: ColumnDef<WarehouseSku>[] = [
  {
    id: "sku",
    header: "SKU",
    accessor: (r) => r.sku,
    sortType: "string",
    cell: (v) => <span className="font-mono text-xs font-medium text-slate-600">{String(v ?? "—")}</span>,
  },
  {
    id: "itemName",
    header: "Component Name",
    accessor: (r) => r.itemName,
    sortType: "string",
    cell: (v) => <span className="font-medium text-slate-900">{String(v ?? "—")}</span>,
  },
  {
    id: "category",
    header: "Category",
    accessor: (r) => r.category,
    sortType: "string",
  },
  {
    id: "warehouse",
    header: "Hub",
    accessor: (r) => r.warehouse,
    sortType: "string",
  },
  {
    id: "stockQty",
    header: "Stock Qty",
    accessor: (r) => r.stockQty,
    sortType: "number",
    align: "right",
  },
  {
    id: "unitPriceUsd",
    header: "Unit Cost ($)",
    accessor: (r) => r.unitPriceUsd,
    sortType: "number",
    align: "right",
    cell: (v) => (typeof v === "number" ? `$${v.toFixed(2)}` : "—"),
  },
  {
    id: "leadDays",
    header: "Lead Time (d)",
    accessor: (r) => r.leadDays,
    sortType: "number",
    align: "right",
  },
  {
    id: "lastRestocked",
    header: "Last Restocked",
    accessor: (r) => r.lastRestocked,
    sortType: "date",
  },
];
