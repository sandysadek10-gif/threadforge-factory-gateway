# Verification & Testing Matrix — THREADFORGE

This document tracks the five engineering validation checks performed on **THREADFORGE** before publishing to the portfolio.

> **Transparency Note:** Baseline factory orders, production logs, and machine schedules are labeled as **Sample data** inside the dashboard. Inventory items are fully dynamic and persisted via `localStorage` (`src/store/stockMaterialsStore.tsx`).

---

## Testing Summary

| # | Test Area | What Was Tested | Expected Result | Status |
|---|-----------|-----------------|-----------------|--------|
| 1 | **Optimization Accuracy** | Submit factory inputs within and above daily shift capacity via `FactoryInputModal` | Output respects `max_daily_capacity` and flags infeasible loads | Pending |
| 2 | **Mathematical Correctness** | Add, edit, and delete stock items (including one below `minLevel` and one with `minLevel = 0`) | `stockValue` and `belowMinimumCount` match manual calculation with no `NaN` values | Pending |
| 3 | **AI Reliability** | Update stock values and query **THREADFORGE AI Copilot** about active alerts | Copilot reflects live dashboard context, or clearly displays an API error/fallback when the key is invalid | Note: Requires valid Gemini API key in `backend/.env` |
| 4 | **Scenario Comparison** | Toggle between **Sample data** (baseline) and **AI Live** optimized plan | Dashboard updates KPIs and clearly distinguishes baseline vs. optimized capacity and shifts | Pending |
| 5 | **Performance** | Search/filter orders and perform rapid inventory CRUD updates | UI remains responsive with immediate state updates and persistence across page refresh | Pending |

---

## How to Reproduce Tests

1. **Start Backend:**
   ```bash
   
 python -m uvicorn backend.auth_server:app --host 127.0.0.1 --port 8002 --reload

  2. **Start Frontend:**
```Bash
npm run dev
Run Manual Checks:

Open Manage Stock → Add a new item below its minLevel → Confirm Inventory, Stock value, and Alerts update immediately.

Refresh the browser → Confirm the item persists via localStorage.

Test search and status filters in the Orders table.