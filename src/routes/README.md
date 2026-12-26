# THREADFORGE — Factory Operations & Dynamic Inventory Dashboard

An interactive manufacturing operations dashboard built with **React, Vite, TypeScript, TanStack Router**, and a **Python (FastAPI)** backend. It replaces static sample inventory views with real-time dynamic stock management, live KPI recalculations, and AI-assisted optimization insights.

---

## Problem Statement
Small and mid-sized garment factories often track orders, machine utilization, costs, and raw materials in disconnected spreadsheets or static dashboards. This leads to:
- Delayed visibility into low-stock materials and late orders.
- Manual recalculation of inventory value and alert counts after every stock change.
- Lack of structured comparison between baseline production plans and AI-optimized shift schedules.

**THREADFORGE** centralizes factory KPIs, dynamic inventory CRUD (`localStorage`-persisted via React Context), and backend AI optimization into a single responsive interface.

---

## Mathematical Model & Core Metrics

### 1. Inventory Value
For each material in stock:
- `StockValue = Sum of (quantity * unit_cost)` for all materials.

### 2. Low-Stock Alert Indicator
- A material is flagged as **Low Stock** if: `quantity < minLevel`
- `BelowMinimumCount = Total number of materials where quantity < minLevel`

### 3. On-Time Delivery Rate
For all completed orders:
- `OnTimeRate = (Number of orders delivered on or before deadline) / (Total completed orders)`

### 4. Machine Utilization (Department / Overall)
- `Utilization = (Total hours used) / (Total hours available)`

### 5. Optimization Constraints (Shift & Capacity Planning)
- **Daily Capacity Constraint:** `planned_units_per_day <= base_daily_capacity * active_shifts`
- **Inventory Safety Constraint:** `quantity >= minLevel` to prevent line stoppages.

---

## Tech Stack
- **Frontend:** React, TypeScript, Vite, TanStack Router, Tailwind CSS, Zod
- **State Management:** React Context (`src/store/stockMaterialsStore.tsx`) with `localStorage` persistence
- **Backend:** Python, FastAPI, Uvicorn (`backend/auth_server.py`) with Gemini API integration

---

## Local Setup & Run

### Backend
```bash
python -m uvicorn backend.auth_server:app --host 127.0.0.1 --port 8002 --reload