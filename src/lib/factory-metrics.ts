import type { CostRecord, Machine, Material, Order, OrderStatus, Product } from "./sample-factory";

const ACTIVE: OrderStatus[] = ["Approved", "In Production", "Quality Inspection", "Ready for Delivery"];

const DAY = 24 * 60 * 60 * 1000;

export function daysBetween(from: string, to: string): number {
  return Math.round((Date.parse(to) - Date.parse(from)) / DAY);
}

export function orderCounts(orders: Order[]) {
  return {
    total: orders.length,
    active: orders.filter((o) => ACTIVE.includes(o.status)).length,
    pending: orders.filter((o) => o.status === "Pending").length,
    completed: orders.filter((o) => o.status === "Delivered").length,
  };
}

export function statusBreakdown(orders: Order[]): { status: OrderStatus; count: number }[] {
  const map = new Map<OrderStatus, number>();
  for (const o of orders) map.set(o.status, (map.get(o.status) ?? 0) + 1);
  return [...map.entries()].map(([status, count]) => ({ status, count }));
}

/** Share of delivered orders that arrived on or before the deadline; null when nothing was delivered. */
export function onTimeRate(orders: Order[]): number | null {
  const delivered = orders.filter((o) => o.status === "Delivered" && o.deliveredOn !== null);
  if (delivered.length === 0) return null;
  const onTime = delivered.filter((o) => (o.deliveredOn ?? "") <= o.deadline).length;
  return onTime / delivered.length;
}

/** Open orders whose deadline is already past on the given date. */
export function lateOrders(orders: Order[], asOf: string): Order[] {
  return orders.filter(
    (o) => o.status !== "Delivered" && o.status !== "Cancelled" && o.deadline < asOf,
  );
}

export function unitsInProduction(orders: Order[]): number {
  return orders.filter((o) => o.status === "In Production").reduce((s, o) => s + o.quantity, 0);
}

export function lowStock(materials: Material[]): Material[] {
  return materials.filter((m) => m.quantity < m.minLevel);
}

export function inventoryValue(materials: Material[]): number {
  return materials.reduce((s, m) => s + m.quantity * m.unitCost, 0);
}

export function deliveredRevenue(orders: Order[], products: Product[]): number {
  const price = new Map(products.map((p) => [p.id, p.price]));
  return orders
    .filter((o) => o.status === "Delivered")
    .reduce((s, o) => s + o.quantity * (price.get(o.productId) ?? 0), 0);
}

export function totalCost(costs: CostRecord[]): number {
  return costs.reduce((s, c) => s + c.amount, 0);
}

export function utilizationByDepartment(
  machines: Machine[],
): { department: string; utilization: number; machines: number }[] {
  const map = new Map<string, { used: number; available: number; machines: number }>();
  for (const m of machines) {
    const cur = map.get(m.department) ?? { used: 0, available: 0, machines: 0 };
    cur.used += m.hoursUsed;
    cur.available += m.hoursAvailable;
    cur.machines += 1;
    map.set(m.department, cur);
  }
  return [...map.entries()].map(([department, v]) => ({
    department,
    utilization: v.available > 0 ? v.used / v.available : 0,
    machines: v.machines,
  }));
}

export function overallUtilization(machines: Machine[]): number | null {
  const available = machines.reduce((s, m) => s + m.hoursAvailable, 0);
  if (available === 0) return null;
  return machines.reduce((s, m) => s + m.hoursUsed, 0) / available;
}
