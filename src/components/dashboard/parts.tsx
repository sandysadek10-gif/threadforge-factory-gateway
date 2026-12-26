import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import type { OrderStatus } from "@/lib/sample-factory";

export function Panel({
  title,
  description,
  action,
  children,
  className,
  id,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  id?: string;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-24 rounded-2xl border border-border/70 bg-card p-5 shadow-card",
        className,
      )}
    >
      <div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-[15px] font-semibold text-foreground">{title}</h2>
          {description ? (
            <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
          ) : null}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

const tones = {
  blue: "bg-accent text-primary",
  teal: "bg-primary-glow/15 text-primary-glow",
  violet: "bg-chart-5/12 text-chart-5",
  amber: "bg-warning/15 text-warning",
} as const;

export function KpiCard({
  icon: Icon,
  label,
  value,
  note,
  tone,
  noteTone = "muted",
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  note: string;
  tone: keyof typeof tones;
  noteTone?: "muted" | "good" | "warn";
}) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-border/70 bg-card p-4 shadow-card">
      <div className={cn("flex h-12 w-12 shrink-0 items-center justify-center rounded-xl", tones[tone])}>
        <Icon className="h-5 w-5" />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="text-2xl font-bold leading-tight text-foreground">{value}</p>
        <p
          className={cn(
            "text-xs",
            noteTone === "good" && "text-success",
            noteTone === "warn" && "text-warning",
            noteTone === "muted" && "text-muted-foreground",
          )}
        >
          {note}
        </p>
      </div>
    </div>
  );
}

const statusTone: Record<OrderStatus, string> = {
  Pending: "bg-muted text-muted-foreground",
  Approved: "bg-accent text-accent-foreground",
  "In Production": "bg-primary-glow/15 text-primary-glow",
  "Quality Inspection": "bg-chart-5/12 text-chart-5",
  "Ready for Delivery": "bg-warning/15 text-warning",
  Delivered: "bg-success/15 text-success",
  Cancelled: "bg-destructive/10 text-destructive",
};

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold",
        statusTone[status],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {status}
    </span>
  );
}

export function LegendRow({
  color,
  label,
  value,
  share,
}: {
  color: string;
  label: string;
  value: string;
  share?: string;
}) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-2 text-xs">
      <span className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />
      <span className="truncate text-muted-foreground">{label}</span>
      <span className="font-semibold text-foreground">{value}</span>
      {share ? <span className="w-9 text-right text-muted-foreground">{share}</span> : null}
    </div>
  );
}
