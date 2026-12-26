import { useState } from "react";
import { SlidersHorizontal, X, Sparkles, Loader2 } from "lucide-react";

export type OptimizeResult = {
  metrics: {
    total_orders: number;
    active_orders: number;
    units_in_production: number;
    on_time_delivery: number;
    alerts_count: number;
  };
  max_daily_capacity: number;
  recommended_shifts: number;
  recommendations: string[];
};

export function FactoryInputModal({ onApply }: { onApply: (res: OptimizeResult) => void }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    total_orders: 13,
    available_machines: 12,
    daily_hours: 8,
    fabric_meters: 2500,
    urgent_orders: 3,
  });

  async function handleOptimize(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8002/ai/optimize-factory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      onApply(data);
      setOpen(false);
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="inline-flex items-center gap-2 rounded-full border border-gold/50 bg-gold/10 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold/20"
      >
        <SlidersHorizontal className="size-3.5" /> AI Input & Optimize
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gold/30 bg-[#0b1220] p-6 shadow-2xl">
            <div className="mb-5 flex items-center justify-between">
              <div className="flex items-center gap-2 text-gold">
                <Sparkles className="size-4" />
                <h3 className="text-sm font-semibold text-white">Generate & Optimize Factory Plan</h3>
              </div>
              <button onClick={() => setOpen(false)} className="text-slate-400 hover:text-white">
                <X className="size-4" />
              </button>
            </div>

            <form onSubmit={handleOptimize} className="space-y-3 text-xs">
              {[
                { key: "total_orders", label: "Total Orders" },
                { key: "available_machines", label: "Available Machines" },
                { key: "daily_hours", label: "Daily Operating Hours" },
                { key: "fabric_meters", label: "Available Fabric (meters)" },
                { key: "urgent_orders", label: "Urgent Orders" },
              ].map(({ key, label }) => (
                <label key={key} className="block space-y-1">
                  <span className="text-slate-300">{label}</span>
                  <input
                    type="number"
                    value={form[key as keyof typeof form]}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, [key]: Number(e.target.value) }))
                    }
                    className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-white focus:border-gold/60 focus:outline-none"
                  />
                </label>
              ))}

              <button
                type="submit"
                disabled={loading}
                className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gold py-2.5 text-xs font-semibold text-[#0b1220] transition hover:bg-gold/90 disabled:opacity-50"
              >
                {loading ? <Loader2 className="size-4 animate-spin" /> : <Sparkles className="size-4" />}
                {loading ? "Calculating..." : "Analyze & Update Dashboard"}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}