import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  Bell,
  ChevronRight,
  ClipboardList,
  Cog,
  PackageCheck,
  PackagePlus,
  Search,
  Shirt,
  Sparkles,
  Wrench,
  X,
} from "lucide-react";
import { useState } from "react";
import { z } from "zod";

import { AddItemsSection } from "@/components/AddItemsSection";
import { AiCopilotFab } from "@/components/dashboard/AiCopilotFab";
import { AppSidebar, BrandMark, NAV_SECTIONS } from "@/components/dashboard/AppSidebar";
import {
  FactoryInputModal,
  type OptimizeResult,
} from "@/components/dashboard/FactoryInputModal";
import {
  CHART_COLORS,
  DonutChart,
  ProductionAreaChart,
  ProgressRing,
} from "@/components/dashboard/charts";
import { KpiCard, LegendRow, Panel, StatusBadge } from "@/components/dashboard/parts";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  daysBetween,
  deliveredRevenue,
  lateOrders,
  onTimeRate,
  orderCounts,
  overallUtilization,
  statusBreakdown,
  totalCost,
  unitsInProduction,
  utilizationByDepartment,
} from "@/lib/factory-metrics";
import {
  ORDER_STATUSES,
  SAMPLE_AS_OF,
  costRecords,
  machines,
  orders,
  productionLog,
  products,
} from "@/lib/sample-factory";
import { cn } from "@/lib/utils";
import { useStockMaterials } from "@/store/stockMaterialsStore";

const searchSchema = z.object({
  q: z.string().optional(),
  status: z.string().optional(),
  days: z.number().optional(),
  stage: z.string().optional(),
});

export const Route = createFileRoute("/dashboard")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Dashboard — ThreadForge" },
      {
        name: "description",
        content:
          "ThreadForge factory dashboard: orders, production output, machines, costs, inventory and alerts on one page.",
      },
      { property: "og:title", content: "Dashboard — ThreadForge" },
      {
        property: "og:description",
        content:
          "Orders, production output, machines, costs, inventory and alerts for a clothing factory on one page.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function shortDate(iso: string): string {
  const [, m, d] = iso.split("-");
  return `${MONTHS[Number(m) - 1] ?? ""} ${Number(d)}`;
}

function longDate(iso: string): string {
  const [y] = iso.split("-");
  return `${shortDate(iso)}, ${y ?? ""}`;
}

const money = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
const num = (n: number) => n.toLocaleString("en-US");
const pct = (n: number) => `${Math.round(n * 100)}%`;

const STAGES = [
  { key: "finishing", label: "Finished garments" },
  { key: "sewing", label: "Sewing" },
  { key: "cutting", label: "Cutting" },
] as const;

function Dashboard() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const [active, setActive] = useState("overview");
  const [collapsed, setCollapsed] = useState(false);
  const [aiPlan, setAiPlan] = useState<OptimizeResult | null>(null);
  const [manageStockOpen, setManageStockOpen] = useState(false);

  const { materials, stockValue, belowMinimumCount } = useStockMaterials();

  const q = search.q ?? "";
  const status = ORDER_STATUSES.find((s) => s === search.status) ?? "all";
  const days = search.days === 7 ? 7 : 14;
  const stage = STAGES.find((s) => s.key === search.stage) ?? STAGES[0];

  const goTo = (id: string) => {
    setActive(id);
    if (id === "inventory") {
      setManageStockOpen(true);
    }
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Calculated from the sample records + live stock materials store
  const counts = orderCounts(orders);
  const onTime = onTimeRate(orders);
  const late = lateOrders(orders, SAMPLE_AS_OF);
  const lowMaterials = materials.filter((m) => m.quantity < m.minLevel);
  const inMaintenance = machines.filter((m) => m.status === "Maintenance");
  const running = machines.filter((m) => m.status === "Running").length;
  const utilization = overallUtilization(machines);
  const byDept = utilizationByDepartment(machines);
  const breakdown = statusBreakdown(orders);
  const costTotal = totalCost(costRecords);
  const revenue = deliveredRevenue(orders, products);
  const baseAlertCount = late.length + belowMinimumCount + inMaintenance.length;

  // Live AI overrides when the user submits factory inputs
  const totalOrdersValue = aiPlan?.metrics.total_orders ?? counts.total;
  const activeOrdersValue = aiPlan?.metrics.active_orders ?? counts.active;
  const unitsInProdValue = aiPlan?.metrics.units_in_production ?? unitsInProduction(orders);
  const alertCount = aiPlan?.metrics.alerts_count ?? baseAlertCount;
  const onTimeRateValue = aiPlan ? aiPlan.metrics.on_time_delivery / 100 : onTime;

  const log = productionLog.slice(-days);
  const chartData = log.map((d) => ({ label: shortDate(d.date), units: d[stage.key] }));
  const periodUnits = log.reduce((s, d) => s + d[stage.key], 0);
  const workingDays = log.filter((d) => d[stage.key] > 0).length;
  const bestDay = log.length > 0
    ? log.reduce((best, d) => (d[stage.key] > best[stage.key] ? d : best), log[0]!)
    : null;
  const firstLogDate = log[0]?.date ?? SAMPLE_AS_OF;
  const lastLogDate = log[log.length - 1]?.date ?? SAMPLE_AS_OF;

  const productName = new Map(products.map((p) => [p.id, p.name]));
  const needle = q.trim().toLowerCase();
  const visibleOrders = orders.filter((o) => {
    if (status !== "all" && o.status !== status) return false;
    if (!needle) return true;
    return [o.id, o.customer, productName.get(o.productId) ?? ""].some((v) =>
      v.toLowerCase().includes(needle),
    );
  });

  return (
    <div className="flex min-h-screen bg-background">
      <AppSidebar
        active={active}
        onNavigate={goTo}
        collapsed={collapsed}
        onToggle={() => setCollapsed((c) => !c)}
      />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 border-b border-border/60 bg-background/85 px-4 py-3 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <div className="flex min-w-0 items-center gap-4">
              <div className="lg:hidden">
                <BrandMark compact />
              </div>
              <div className="min-w-0">
                <h1 className="truncate text-xl font-bold text-foreground sm:text-2xl">Dashboard</h1>
                <p className="truncate text-xs text-muted-foreground sm:text-sm">
                  {aiPlan
                    ? `AI optimized plan · max capacity ${num(aiPlan.max_daily_capacity)} units/day`
                    : "Sample factory"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="relative hidden md:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={q}
                  onChange={(e) => {
                    const value = e.target.value;
                    void navigate({
                      to: ".",
                      search: (prev) => {
                        const { q: _drop, ...rest } = prev;
                        return value ? { ...rest, q: value } : rest;
                      },
                      replace: true,
                      resetScroll: false,
                    });
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") goTo("orders");
                  }}
                  aria-label="Search orders"
                  placeholder="Search orders, customers, products…"
                  className="h-10 w-72 rounded-full border-border/70 bg-card pl-9 shadow-card"
                />
              </div>
              <button
                type="button"
                onClick={() => setManageStockOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-border/80 bg-card px-3.5 text-xs font-semibold text-foreground shadow-card transition-colors hover:bg-accent"
              >
                <PackagePlus className="h-4 w-4 text-primary" />
                <span>Manage Stock</span>
              </button>
              <FactoryInputModal onApply={setAiPlan} />
              <span className="hidden rounded-full bg-warning/15 px-3 py-1.5 text-xs font-semibold text-warning sm:inline">
                {aiPlan ? "AI Live" : "Sample data"}
              </span>
              <button
                type="button"
                onClick={() => goTo("alerts")}
                aria-label={`View ${alertCount} alerts`}
                className="relative flex h-10 w-10 items-center justify-center rounded-full border border-border/70 bg-card text-foreground shadow-card transition-colors hover:bg-accent"
              >
                <Bell className="h-[18px] w-[18px]" />
                {alertCount > 0 ? (
                  <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
                    {alertCount}
                  </span>
                ) : null}
              </button>
            </div>
          </div>

          <nav
            aria-label="Sections"
            className="-mx-1 mt-3 flex gap-1.5 overflow-x-auto px-1 pb-1 lg:hidden"
          >
            {NAV_SECTIONS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => goTo(id)}
                className={cn(
                  "whitespace-nowrap rounded-full px-3 py-1.5 text-xs font-semibold transition-colors",
                  active === id
                    ? "bg-gradient-primary text-primary-foreground"
                    : "bg-card text-muted-foreground",
                )}
              >
                {label}
              </button>
            ))}
          </nav>
        </header>

        <main className="space-y-5 px-4 py-5 sm:px-6 lg:px-8">
          {manageStockOpen ? (
            <section
              aria-label="Manage inventory items"
              className="rounded-2xl border border-primary/30 bg-card p-4 shadow-card"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="text-sm font-semibold text-foreground">
                  إدارة سلع المخزون (إضافة / تعديل / حذف)
                </span>
                <button
                  type="button"
                  onClick={() => setManageStockOpen(false)}
                  aria-label="Close stock manager"
                  className="inline-flex items-center gap-1 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground hover:text-foreground"
                >
                  <X className="h-3.5 w-3.5" />
                  إغلاق
                </button>
              </div>
              <AddItemsSection />
            </section>
          ) : null}

          {aiPlan ? (
            <section
              aria-label="AI recommendations"
              className="rounded-2xl border border-gold/40 bg-card/90 p-4 shadow-card"
            >
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                  <Sparkles className="h-4 w-4 text-gold" />
                  AI Optimization Recommendations
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-semibold text-gold">
                    Recommended shifts: {aiPlan.recommended_shifts}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAiPlan(null)}
                    className="rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                  >
                    Reset to sample
                  </button>
                </div>
              </div>
              <ul className="space-y-1 text-xs text-muted-foreground">
                {aiPlan.recommendations.map((rec, idx) => (
                  <li key={idx}>• {rec}</li>
                ))}
              </ul>
            </section>
          ) : null}

          {/* KPI row */}
          <section
            id="overview"
            aria-label="Key figures"
            className="grid scroll-mt-24 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5"
          >
            <KpiCard
              icon={ClipboardList}
              label="Total Orders"
              value={num(totalOrdersValue)}
              note={
                aiPlan
                  ? `Max daily capacity: ${num(aiPlan.max_daily_capacity)} units`
                  : `${counts.completed} delivered · ${counts.pending} pending`
              }
              tone="blue"
            />
            <KpiCard
              icon={PackageCheck}
              label="Active Orders"
              value={num(activeOrdersValue)}
              note={late.length > 0 ? `${late.length} past deadline` : "All within deadline"}
              noteTone={late.length > 0 ? "warn" : "good"}
              tone="teal"
            />
            <KpiCard
              icon={Shirt}
              label="Units in Production"
              value={num(unitsInProdValue)}
              note="Across orders in production"
              tone="violet"
            />
            <KpiCard
              icon={AlertTriangle}
              label="Alerts"
              value={num(alertCount)}
              note={alertCount > 0 ? "Requires attention" : "Nothing to review"}
              noteTone={alertCount > 0 ? "warn" : "good"}
              tone="amber"
            />
            <div className="flex items-center gap-4 rounded-2xl border border-border/70 bg-card p-4 shadow-card lg:col-span-2 2xl:col-span-1">
              {onTimeRateValue === null ? (
                <p className="text-xs text-muted-foreground">
                  Insufficient data — Please provide the required information.
                </p>
              ) : (
                <>
                  <ProgressRing value={onTimeRateValue} label="On-time delivery rate" />
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-muted-foreground">
                      On-Time Delivery
                    </p>
                    <p className="text-sm font-semibold text-foreground">
                      {aiPlan
                        ? `${aiPlan.metrics.on_time_delivery}% estimated`
                        : `${Math.round(onTimeRateValue * counts.completed)} of ${counts.completed} orders`}
                    </p>
                    <p className="text-xs text-muted-foreground">Delivered by deadline</p>
                  </div>
                </>
              )}
            </div>
          </section>

          {/* Production + order status */}
          <div className="grid gap-5 xl:grid-cols-5">
            <Panel
              id="production"
              title="Production Overview"
              description={`Units completed per day · ${shortDate(firstLogDate)} – ${shortDate(lastLogDate)}`}
              className="xl:col-span-3"
              action={
                <div className="flex flex-wrap justify-end gap-2">
                  <Select
                    value={stage.key}
                    onValueChange={(v) =>
                      void navigate({
                        to: ".",
                        search: (prev) => ({ ...prev, stage: v }),
                        replace: true,
                        resetScroll: false,
                      })
                    }
                  >
                    <SelectTrigger aria-label="Production stage" className="h-9 w-[160px] rounded-lg text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STAGES.map((s) => (
                        <SelectItem key={s.key} value={s.key}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Select
                    value={String(days)}
                    onValueChange={(v) =>
                      void navigate({
                        to: ".",
                        search: (prev) => ({ ...prev, days: Number(v) }),
                        replace: true,
                        resetScroll: false,
                      })
                    }
                  >
                    <SelectTrigger aria-label="Time range" className="h-9 w-[130px] rounded-lg text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="7">Last 7 days</SelectItem>
                      <SelectItem value="14">Last 14 days</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              }
            >
              <div className="h-60">
                <ProductionAreaChart data={chartData} seriesLabel={stage.label} />
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                {[
                  { label: "Total units", value: num(periodUnits), note: `in ${days} days` },
                  {
                    label: "Daily average",
                    value: workingDays > 0 ? num(Math.round(periodUnits / workingDays)) : "—",
                    note: `over ${workingDays} working days`,
                  },
                  {
                    label: "Best day",
                    value: bestDay ? num(bestDay[stage.key]) : "—",
                    note: bestDay ? shortDate(bestDay.date) : "no data",
                  },
                  {
                    label: "Days without output",
                    value: num(days - workingDays),
                    note: "no units recorded",
                  },
                ].map((s) => (
                  <div key={s.label} className="rounded-xl border border-border/70 p-3">
                    <p className="text-[11px] text-muted-foreground">{s.label}</p>
                    <p className="text-xl font-bold text-foreground">{s.value}</p>
                    <p className="text-[11px] text-muted-foreground">{s.note}</p>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel
              title="Orders by Status"
              description="All recorded orders"
              className="xl:col-span-2"
            >
              <div className="grid items-center gap-5 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
                <div className="mx-auto h-48 w-48">
                  <DonutChart
                    data={breakdown.map((b) => ({ name: b.status, value: b.count }))}
                    centerValue={num(counts.total)}
                    centerLabel="Orders"
                    unit="orders"
                  />
                </div>
                <div className="space-y-2.5">
                  {breakdown.map((b, i) => (
                    <LegendRow
                      key={b.status}
                      color={CHART_COLORS[i % CHART_COLORS.length] ?? "var(--chart-1)"}
                      label={b.status}
                      value={num(b.count)}
                      share={pct(b.count / counts.total)}
                    />
                  ))}
                </div>
              </div>
            </Panel>
          </div>

          {/* Machines, costs, alerts */}
          <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
            <Panel
              id="machines"
              title="Machine Utilization"
              description="Hours used ÷ hours available this week"
            >
              <div className="mb-4 flex items-center gap-4">
                {utilization === null ? null : (
                  <ProgressRing value={utilization} label="Overall machine utilization" />
                )}
                <div className="space-y-1 text-xs">
                  <p className="flex items-center gap-2 font-semibold text-foreground">
                    <Cog className="h-4 w-4 text-primary" />
                    {running} of {machines.length} machines running
                  </p>
                  <p className="text-muted-foreground">
                    {machines.filter((m) => m.status === "Idle").length} idle ·{" "}
                    {inMaintenance.length} in maintenance
                  </p>
                </div>
              </div>
              <div className="space-y-3">
                {byDept.map((d) => (
                  <div key={d.department}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="text-muted-foreground">
                        {d.department}{" "}
                        <span className="text-muted-foreground/70">({d.machines})</span>
                      </span>
                      <span className="font-semibold text-foreground">{pct(d.utilization)}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-accent">
                      <div
                        className="h-full rounded-full bg-gradient-primary"
                        style={{ width: pct(d.utilization) }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </Panel>

            <Panel id="costs" title="Cost Breakdown" description="Recorded costs">
              <div className="grid items-center gap-4 sm:grid-cols-[auto_minmax(0,1fr)] xl:grid-cols-1">
                <div className="mx-auto h-40 w-40">
                  <DonutChart
                    data={costRecords.map((c) => ({ name: c.category, value: c.amount }))}
                    centerValue={money(costTotal)}
                    centerLabel="Total"
                    unit="USD"
                  />
                </div>
                <div className="space-y-2">
                  {costRecords.map((c, i) => (
                    <LegendRow
                      key={c.category}
                      color={CHART_COLORS[i % CHART_COLORS.length] ?? "var(--chart-1)"}
                      label={c.category}
                      value={money(c.amount)}
                      share={pct(c.amount / costTotal)}
                    />
                  ))}
                </div>
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3 border-t border-border/70 pt-4">
                <div>
                  <p className="text-[11px] text-muted-foreground">Revenue, delivered orders</p>
                  <p className="text-lg font-bold text-foreground">{money(revenue)}</p>
                </div>
                <div>
                  <p className="text-[11px] text-muted-foreground">Revenue − recorded costs</p>
                  <p
                    className={cn(
                      "text-lg font-bold",
                      revenue - costTotal >= 0 ? "text-success" : "text-destructive",
                    )}
                  >
                    {money(revenue - costTotal)}
                  </p>
                </div>
              </div>
            </Panel>

            <Panel
              id="alerts"
              title="Alerts"
              description="Late orders, low stock and maintenance"
              className="lg:col-span-2 xl:col-span-1"
            >
              {baseAlertCount === 0 ? (
                <p className="py-8 text-center text-sm text-muted-foreground">
                  No alerts from the current records.
                </p>
              ) : (
                <ul className="divide-y divide-border/70">
                  {late.map((o) => (
                    <AlertItem
                      key={o.id}
                      tone="danger"
                      title={`Order ${o.id} is ${daysBetween(o.deadline, SAMPLE_AS_OF)} days past deadline`}
                      detail={`${o.customer} · ${o.status}`}
                      onOpen={() => goTo("orders")}
                    />
                  ))}
                  {lowMaterials.map((m) => (
                    <AlertItem
                      key={m.id}
                      tone="warn"
                      title={`${m.name} below minimum stock`}
                      detail={`${num(m.quantity)} ${m.unit} on hand · minimum ${num(m.minLevel)} ${m.unit}`}
                      onOpen={() => goTo("inventory")}
                    />
                  ))}
                  {inMaintenance.map((m) => (
                    <AlertItem
                      key={m.id}
                      tone="info"
                      title={`${m.name} in maintenance`}
                      detail={`${m.department} · ${m.id}`}
                      onOpen={() => goTo("machines")}
                    />
                  ))}
                </ul>
              )}
            </Panel>
          </div>

          {/* Orders + inventory */}
          <div className="grid gap-5 xl:grid-cols-3">
            <Panel
              id="orders"
              title="Orders"
              description={`Showing ${visibleOrders.length} of ${orders.length} orders`}
              className="xl:col-span-2"
              action={
                <Select
                  value={status}
                  onValueChange={(v) =>
                    void navigate({
                      to: ".",
                      search: (prev) => {
                        const { status: _drop, ...rest } = prev;
                        return v === "all" ? rest : { ...rest, status: v };
                      },
                      replace: true,
                      resetScroll: false,
                    })
                  }
                >
                  <SelectTrigger aria-label="Order status" className="h-9 w-[170px] rounded-lg text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All statuses</SelectItem>
                    {ORDER_STATUSES.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              }
            >
              {visibleOrders.length === 0 ? (
                <p className="py-10 text-center text-sm text-muted-foreground">
                  No orders match this search.
                </p>
              ) : (
                <div className="overflow-hidden rounded-xl border border-border/70">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-muted/60 hover:bg-muted/60">
                        <TableHead>Order</TableHead>
                        <TableHead>Customer</TableHead>
                        <TableHead>Product</TableHead>
                        <TableHead className="text-right">Quantity</TableHead>
                        <TableHead>Deadline</TableHead>
                        <TableHead>Status</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {visibleOrders.map((o) => {
                        const isLate = late.some((l) => l.id === o.id);
                        return (
                          <TableRow key={o.id}>
                            <TableCell className="whitespace-nowrap font-semibold text-foreground">{o.id}</TableCell>
                            <TableCell>{o.customer}</TableCell>
                            <TableCell>{productName.get(o.productId) ?? "—"}</TableCell>
                            <TableCell className="text-right tabular-nums">
                              {num(o.quantity)}
                            </TableCell>
                            <TableCell
                              className={cn("whitespace-nowrap", isLate && "font-semibold text-destructive")}
                            >
                              {longDate(o.deadline)}
                            </TableCell>
                            <TableCell>
                              <StatusBadge status={o.status} />
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}
            </Panel>

            <Panel
              id="inventory"
              title="Inventory"
              description={`Stock value ${money(stockValue)} · ${belowMinimumCount} below minimum`}
              action={
                <button
                  type="button"
                  onClick={() => setManageStockOpen(true)}
                  className="rounded-lg border border-border px-2.5 py-1 text-xs font-medium text-foreground hover:bg-accent"
                >
                  Edit / Add
                </button>
              }
            >
              <ul className="space-y-3.5">
                {materials.map((m) => {
                  const isLow = m.quantity < m.minLevel;
                  const fill = m.minLevel > 0 ? Math.min(1, m.quantity / (m.minLevel * 2)) : 0;
                  return (
                    <li key={m.id}>
                      <div className="mb-1 grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-xs">
                        <span className="truncate font-medium text-foreground">{m.name}</span>
                        <span className={cn("tabular-nums", isLow ? "font-semibold text-warning" : "text-muted-foreground")}>
                          {num(m.quantity)} / min {num(m.minLevel)} {m.unit}
                        </span>
                      </div>
                      <div className="relative h-2 rounded-full bg-accent">
                        <div
                          className={cn("h-full rounded-full", isLow ? "bg-warning" : "bg-gradient-primary")}
                          style={{ width: pct(fill) }}
                        />
                        <span
                          aria-hidden
                          className="absolute top-1/2 h-3.5 w-0.5 -translate-y-1/2 rounded bg-foreground/40"
                          style={{ left: "50%" }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
              <p className="mt-4 text-[11px] text-muted-foreground">
                The marker on each bar is the minimum stock level.
              </p>
            </Panel>
          </div>
        </main>
      </div>

      <AiCopilotFab
        context={{
          totalOrders: totalOrdersValue,
          alerts: alertCount,
          onTime: onTimeRateValue ? Math.round(onTimeRateValue * 100) : 75,
        }}
      />
    </div>
  );
}

function AlertItem({
  tone,
  title,
  detail,
  onOpen,
}: {
  tone: "danger" | "warn" | "info";
  title: string;
  detail: string;
  onOpen: () => void;
}) {
  const Icon = tone === "info" ? Wrench : AlertTriangle;
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="grid w-full grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-1 py-3 text-left transition-colors hover:bg-accent/50"
      >
        <span
          className={cn(
            "flex h-9 w-9 items-center justify-center rounded-lg",
            tone === "danger" && "bg-destructive/10 text-destructive",
            tone === "warn" && "bg-warning/15 text-warning",
            tone === "info" && "bg-accent text-primary",
          )}
        >
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0">
          <span className="block text-sm font-medium text-foreground">{title}</span>
          <span className="block text-xs text-muted-foreground">{detail}</span>
        </span>
        <ChevronRight className="h-4 w-4 text-muted-foreground" />
      </button>
    </li>
  );
}