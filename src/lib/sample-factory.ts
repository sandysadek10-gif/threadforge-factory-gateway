// Demonstration records for the sample factory. Every figure on the dashboard is
// calculated from these records by the functions in factory-metrics.ts.

export const SAMPLE_AS_OF = "2026-12-21";

export type OrderStatus =
  | "Pending"
  | "Approved"
  | "In Production"
  | "Quality Inspection"
  | "Ready for Delivery"
  | "Delivered"
  | "Cancelled";

export const ORDER_STATUSES: OrderStatus[] = [
  "Pending",
  "Approved",
  "In Production",
  "Quality Inspection",
  "Ready for Delivery",
  "Delivered",
  "Cancelled",
];

export interface Product {
  id: string;
  name: string;
  unitCost: number;
  price: number;
}

export interface Order {
  id: string;
  customer: string;
  productId: string;
  quantity: number;
  orderDate: string;
  deadline: string;
  status: OrderStatus;
  deliveredOn: string | null;
}

export interface ProductionDay {
  date: string;
  cutting: number;
  sewing: number;
  finishing: number;
}

export interface Machine {
  id: string;
  name: string;
  department: string;
  status: "Running" | "Idle" | "Maintenance";
  hoursUsed: number;
  hoursAvailable: number;
}

export interface Material {
  id: string;
  name: string;
  unit: string;
  quantity: number;
  minLevel: number;
  unitCost: number;
}

export interface CostRecord {
  category: string;
  amount: number;
}

export const products: Product[] = [
  { id: "P-001", name: "Oversized Plaid Shirt", unitCost: 11.4, price: 24 },
  { id: "P-002", name: "Graphic T-Shirt", unitCost: 4.2, price: 9.5 },
  { id: "P-003", name: "Colorblock Windbreaker", unitCost: 18.6, price: 39 },
  { id: "P-004", name: "Layered Sweatshirt", unitCost: 12.8, price: 27 },
  { id: "P-005", name: "Athletic Shorts", unitCost: 5.1, price: 11 },
  { id: "P-006", name: "Tracksuit Set", unitCost: 21.5, price: 46 },
  { id: "P-007", name: "Wide-Leg Track Pants", unitCost: 9.7, price: 21 },
];

const o = (
  id: string,
  customer: string,
  productId: string,
  quantity: number,
  orderDate: string,
  deadline: string,
  status: OrderStatus,
  deliveredOn: string | null = null,
): Order => ({ id, customer, productId, quantity, orderDate, deadline, status, deliveredOn });

export const orders: Order[] = [
  o("SO-1041", "Northline Apparel", "P-002", 1200, "2026-11-18", "2026-12-05", "Delivered", "2026-12-04"),
  o("SO-1042", "Urban Loom", "P-004", 600, "2026-11-20", "2026-12-08", "Delivered", "2026-12-10"),
  o("SO-1043", "Peak Athletics", "P-005", 900, "2026-11-24", "2026-12-12", "Delivered", "2026-12-11"),
  o("SO-1044", "Coastline Retail", "P-001", 450, "2026-11-27", "2026-12-15", "Delivered", "2026-12-15"),
  o("SO-1045", "Northline Apparel", "P-006", 300, "2026-12-01", "2026-12-19", "Ready for Delivery"),
  o("SO-1046", "Metro Streetwear", "P-003", 500, "2026-12-02", "2026-12-24", "Quality Inspection"),
  o("SO-1047", "Peak Athletics", "P-007", 800, "2026-12-04", "2026-12-28", "In Production"),
  o("SO-1048", "Urban Loom", "P-002", 1500, "2026-12-07", "2026-12-30", "In Production"),
  o("SO-1049", "Harbor Kids", "P-004", 400, "2026-12-09", "2027-01-06", "In Production"),
  o("SO-1050", "Coastline Retail", "P-005", 700, "2026-12-12", "2027-01-09", "Approved"),
  o("SO-1051", "Metro Streetwear", "P-001", 350, "2026-12-15", "2027-01-14", "Pending"),
  o("SO-1052", "Harbor Kids", "P-006", 250, "2026-12-17", "2027-01-20", "Pending"),
  o("SO-1053", "Atlas Uniforms", "P-003", 200, "2026-12-10", "2026-12-27", "Cancelled"),
];

const d = (date: string, cutting: number, sewing: number, finishing: number): ProductionDay => ({
  date,
  cutting,
  sewing,
  finishing,
});

export const productionLog: ProductionDay[] = [
  d("2026-12-08", 410, 360, 330),
  d("2026-12-09", 440, 385, 350),
  d("2026-12-10", 395, 370, 365),
  d("2026-12-11", 460, 402, 348),
  d("2026-12-12", 380, 344, 372),
  d("2026-12-13", 0, 0, 0),
  d("2026-12-14", 452, 398, 341),
  d("2026-12-15", 470, 421, 388),
  d("2026-12-16", 430, 376, 402),
  d("2026-12-17", 485, 433, 369),
  d("2026-12-18", 448, 410, 415),
  d("2026-12-19", 360, 322, 384),
  d("2026-12-20", 0, 0, 0),
  d("2026-12-21", 476, 428, 396),
];

export const machines: Machine[] = [
  { id: "M-01", name: "Auto Fabric Cutter", department: "Cutting", status: "Running", hoursUsed: 41, hoursAvailable: 48 },
  { id: "M-02", name: "Band Knife Cutter", department: "Cutting", status: "Idle", hoursUsed: 22, hoursAvailable: 48 },
  { id: "M-03", name: "Lockstitch Line A", department: "Sewing", status: "Running", hoursUsed: 46, hoursAvailable: 48 },
  { id: "M-04", name: "Lockstitch Line B", department: "Sewing", status: "Running", hoursUsed: 45, hoursAvailable: 48 },
  { id: "M-05", name: "Overlock Line", department: "Sewing", status: "Running", hoursUsed: 44, hoursAvailable: 48 },
  { id: "M-06", name: "Flatlock Machine", department: "Sewing", status: "Maintenance", hoursUsed: 18, hoursAvailable: 48 },
  { id: "M-07", name: "Screen Printing Press", department: "Printing", status: "Running", hoursUsed: 30, hoursAvailable: 48 },
  { id: "M-08", name: "Embroidery Unit", department: "Printing", status: "Idle", hoursUsed: 14, hoursAvailable: 48 },
  { id: "M-09", name: "Steam Press Station", department: "Finishing", status: "Running", hoursUsed: 36, hoursAvailable: 48 },
  { id: "M-10", name: "Packaging Line", department: "Finishing", status: "Running", hoursUsed: 33, hoursAvailable: 48 },
];

export const materials: Material[] = [
  { id: "MAT-01", name: "Cotton Jersey Fabric", unit: "m", quantity: 3200, minLevel: 2000, unitCost: 3.1 },
  { id: "MAT-02", name: "Fleece Fabric", unit: "m", quantity: 640, minLevel: 900, unitCost: 4.6 },
  { id: "MAT-03", name: "Nylon Shell Fabric", unit: "m", quantity: 1150, minLevel: 800, unitCost: 5.2 },
  { id: "MAT-04", name: "Sewing Thread", unit: "cones", quantity: 410, minLevel: 300, unitCost: 1.8 },
  { id: "MAT-05", name: "Zippers", unit: "pcs", quantity: 380, minLevel: 600, unitCost: 0.45 },
  { id: "MAT-06", name: "Neck Ribbing", unit: "m", quantity: 520, minLevel: 400, unitCost: 1.2 },
  { id: "MAT-07", name: "Woven Labels", unit: "pcs", quantity: 7400, minLevel: 5000, unitCost: 0.04 },
  { id: "MAT-08", name: "Poly Bags", unit: "pcs", quantity: 2100, minLevel: 3000, unitCost: 0.03 },
];

export const costRecords: CostRecord[] = [
  { category: "Raw materials", amount: 38400 },
  { category: "Labor", amount: 21600 },
  { category: "Electricity", amount: 4300 },
  { category: "Maintenance", amount: 2150 },
  { category: "Transportation", amount: 3700 },
  { category: "Packaging", amount: 1900 },
  { category: "Rent", amount: 6500 },
];
