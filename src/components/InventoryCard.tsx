import React from "react";
import { useStockMaterials } from "../store/stockMaterialsStore";

export const InventoryCard: React.FC = () => {
  const { materials, stockValue, belowMinimumCount } = useStockMaterials();

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950/70 p-4 text-slate-100">
      <div className="mb-3">
        <h3 className="text-base font-semibold">Inventory</h3>
        <p className="text-xs text-slate-400">
          Stock value ${stockValue.toLocaleString()} · {belowMinimumCount} below minimum
        </p>
      </div>

      <div className="space-y-3">
        {materials.map((m) => {
          const ratio = m.minLevel > 0 ? Math.min(100, (m.quantity / (m.minLevel * 1.6)) * 100) : 100;
          const isLow = m.quantity < m.minLevel;
          return (
            <div key={m.id} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-200">{m.name}</span>
                <span className={isLow ? "font-semibold text-amber-300" : "text-slate-400"}>
                  {m.quantity.toLocaleString()} / min {m.minLevel.toLocaleString()}
                </span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                <div
                  className={`h-full rounded-full ${isLow ? "bg-amber-400" : "bg-sky-400"}`}
                  style={{ width: `${ratio}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};