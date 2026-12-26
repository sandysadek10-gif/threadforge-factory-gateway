import React, { useState } from "react";
import { useStockMaterials } from "../store/stockMaterialsStore";

export const AddItemsSection: React.FC = () => {
  const { materials, addMaterial, deleteMaterial, updateQuantity, resetToDefault } =
    useStockMaterials();

  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState(500);
  const [minLevel, setMinLevel] = useState(300);
  const [unitCost, setUnitCost] = useState(1.5);
  const [unit, setUnit] = useState("pcs");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    addMaterial({
      name: name.trim(),
      quantity: Math.max(0, Number(quantity) || 0),
      minLevel: Math.max(0, Number(minLevel) || 0),
      unitCost: Math.max(0, Number(unitCost) || 0),
      unit: unit.trim() || "pcs",
    });
    setName("");
  };

  return (
    <div className="space-y-4 rounded-xl border border-slate-800 bg-slate-950/80 p-4 text-slate-100">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold">إضافة وحذف سلع المخزون (Inventory)</h3>
          <p className="text-xs text-slate-400">
            أي سلعة تحذفيها أو تضيفيها هنا تتحدث فوراً في لوحة Inventory بالداشبورد.
          </p>
        </div>
        <button
          type="button"
          onClick={resetToDefault}
          className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs text-slate-300 hover:bg-slate-800"
        >
          استرجاع الـ 8 سلع الأساسية
        </button>
      </div>

      <form onSubmit={handleAdd} className="grid grid-cols-1 gap-2 md:grid-cols-6">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="اسم السلعة (مثلاً Buttons)"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
          required
        />
        <input
          type="number"
          min={0}
          value={quantity}
          onChange={(e) => setQuantity(Number(e.target.value))}
          placeholder="الكمية الحالية"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
        />
        <input
          type="number"
          min={0}
          value={minLevel}
          onChange={(e) => setMinLevel(Number(e.target.value))}
          placeholder="الحد الأدنى"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
        />
        <input
          type="number"
          step="0.05"
          min={0}
          value={unitCost}
          onChange={(e) => setUnitCost(Number(e.target.value))}
          placeholder="سعر الوحدة ($)"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
        />
        <input
          value={unit}
          onChange={(e) => setUnit(e.target.value)}
          placeholder="الوحدة (m / pcs)"
          className="rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-sm"
        />
        <button
          type="submit"
          className="rounded-lg bg-amber-300 px-3 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-200"
        >
          + إضافة
        </button>
      </form>

      <div className="divide-y divide-slate-800 rounded-lg border border-slate-800">
        {materials.length === 0 ? (
          <div className="p-4 text-center text-sm text-slate-400">
            المخزون فاضي حالياً — أضيفي سلعة أو استرجعي الأساسيات.
          </div>
        ) : (
          materials.map((m) => {
            const isLow = m.quantity < m.minLevel;
            return (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-3 px-3 py-2.5 text-sm"
              >
                <div>
                  <span className="font-medium">{m.name}</span>
                  <span className="mr-2 text-xs text-slate-400">
                    (min {m.minLevel.toLocaleString()} {m.unit})
                  </span>
                  {isLow && (
                    <span className="mr-2 rounded bg-rose-500/20 px-2 py-0.5 text-xs text-rose-300">
                      below minimum
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min={0}
                    value={m.quantity}
                    onChange={(e) => updateQuantity(m.id, Number(e.target.value))}
                    className="w-24 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => deleteMaterial(m.id)}
                    className="rounded bg-rose-500/20 px-2.5 py-1 text-xs text-rose-300 hover:bg-rose-500/30"
                  >
                    حذف
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};