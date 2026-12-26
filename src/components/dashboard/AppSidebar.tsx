import {
  AlertTriangle,
  Boxes,
  ChevronsLeft,
  ChevronsRight,
  Cog,
  Factory,
  LayoutDashboard,
  PackageSearch,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

export const NAV_SECTIONS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "production", label: "Production", icon: Factory },
  { id: "machines", label: "Machines", icon: Cog },
  { id: "costs", label: "Cost Analysis", icon: Wallet },
  { id: "alerts", label: "Alerts", icon: AlertTriangle },
  { id: "orders", label: "Orders", icon: PackageSearch },
  { id: "inventory", label: "Inventory", icon: Boxes },
];

export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-primary text-sm font-extrabold text-primary-foreground shadow-glow">
        T
      </div>
      {compact ? null : (
        <div className="min-w-0 leading-tight">
          <p className="text-[15px] font-extrabold tracking-wide text-foreground">THREADFORGE</p>
          <p className="truncate text-[10px] text-muted-foreground">Factory Intelligence</p>
        </div>
      )}
    </div>
  );
}

export function AppSidebar({
  active,
  onNavigate,
  collapsed,
  onToggle,
}: {
  active: string;
  onNavigate: (id: string) => void;
  collapsed: boolean;
  onToggle: () => void;
}) {
  return (
    <aside
      className={cn(
        "sticky top-0 hidden h-screen shrink-0 flex-col border-r border-sidebar-border bg-sidebar px-3 py-5 transition-[width] duration-200 lg:flex",
        collapsed ? "w-[76px]" : "w-60",
      )}
    >
      <div className={cn("mb-6 px-2", collapsed && "flex justify-center px-0")}>
        <BrandMark compact={collapsed} />
      </div>

      <nav aria-label="Sections" className="flex flex-1 flex-col gap-1">
        {NAV_SECTIONS.map(({ id, label, icon: Icon }) => {
          const isActive = active === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onNavigate(id)}
              aria-current={isActive ? "true" : undefined}
              title={collapsed ? label : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-gradient-primary text-primary-foreground shadow-glow"
                  : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {collapsed ? <span className="sr-only">{label}</span> : label}
            </button>
          );
        })}
      </nav>

      {collapsed ? null : (
        <div className="mb-3 rounded-2xl border border-border/70 bg-secondary/60 p-4">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-warning" />
            <p className="text-xs font-semibold text-foreground">Sample factory</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-muted-foreground">
            Figures are calculated from demonstration records, not from a real factory.
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={onToggle}
        className={cn(
          "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
          collapsed && "justify-center px-0",
        )}
      >
        {collapsed ? (
          <>
            <ChevronsRight className="h-[18px] w-[18px]" />
            <span className="sr-only">Expand menu</span>
          </>
        ) : (
          <>
            <ChevronsLeft className="h-[18px] w-[18px]" />
            Collapse
          </>
        )}
      </button>
    </aside>
  );
}
