import React, { createContext, useContext, useEffect, useMemo, useState } from "react";

export interface StockMaterial {
  id: string;
  name: string;
  quantity: number;
  minLevel: number;
  unitCost: number;
  unit: string;
}

const STORAGE_KEY = "threadforge_stock_materials_v1";

export const DEFAULT_STOCK_MATERIALS: StockMaterial[] = [
  { id: "mat-1", name: "Cotton Jersey Fabric", quantity: 3200, minLevel: 2000, unitCost: 2.5, unit: "m" },
  { id: "mat-2", name: "Fleece Fabric", quantity: 640, minLevel: 900, unitCost: 3.4, unit: "m" },
  { id: "mat-3", name: "Nylon Shell Fabric", quantity: 1150, minLevel: 800, unitCost: 4.0, unit: "m" },
  { id: "mat-4", name: "Sewing Thread", quantity: 410, minLevel: 300, unitCost: 1.8, unit: "cones" },
  { id: "mat-5", name: "Zippers", quantity: 380, minLevel: 600, unitCost: 1.2, unit: "pcs" },
  { id: "mat-6", name: "Neck Ribbing", quantity: 520, minLevel: 400, unitCost: 1.5, unit: "m" },
  { id: "mat-7", name: "Woven Labels", quantity: 7400, minLevel: 5000, unitCost: 0.15, unit: "pcs" },
  { id: "mat-8", name: "Poly Bags", quantity: 2100, minLevel: 3000, unitCost: 0.25, unit: "pcs" },
];

interface StockMaterialsContextValue {
  materials: StockMaterial[];
  addMaterial: (item: Omit<StockMaterial, "id">) => void;
  deleteMaterial: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  resetToDefault: () => void;
  stockValue: number;
  belowMinimumCount: number;
}

const StockMaterialsContext = createContext<StockMaterialsContextValue | null>(null);

export const StockMaterialsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [materials, setMaterials] = useState<StockMaterial[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage read error
    }
    return DEFAULT_STOCK_MATERIALS;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(materials));
    } catch {
      // ignore storage write error
    }
  }, [materials]);

  const addMaterial = (item: Omit<StockMaterial, "id">) => {
    const created: StockMaterial = {
      ...item,
      id: `mat-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setMaterials((prev) => [created, ...prev]);
  };

  const deleteMaterial = (id: string) => {
    setMaterials((prev) => prev.filter((m) => m.id !== id));
  };

  const updateQuantity = (id: string, quantity: number) => {
    setMaterials((prev) =>
      prev.map((m) => (m.id === id ? { ...m, quantity: Math.max(0, quantity) } : m))
    );
  };

  const resetToDefault = () => {
    setMaterials(DEFAULT_STOCK_MATERIALS);
  };

  const stockValue = useMemo(
    () => Math.round(materials.reduce((sum, m) => sum + m.quantity * m.unitCost, 0)),
    [materials]
  );

  const belowMinimumCount = useMemo(
    () => materials.filter((m) => m.quantity < m.minLevel).length,
    [materials]
  );

  return (
    <StockMaterialsContext.Provider
      value={{
        materials,
        addMaterial,
        deleteMaterial,
        updateQuantity,
        resetToDefault,
        stockValue,
        belowMinimumCount,
      }}
    >
      {children}
    </StockMaterialsContext.Provider>
  );
};

export const useStockMaterials = () => {
  const ctx = useContext(StockMaterialsContext);
  if (!ctx) throw new Error("useStockMaterials must be used inside StockMaterialsProvider");
  return ctx;
};