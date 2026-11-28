# Architecture & Design Document (UI/UX)

## 1. Overview
The `iitb-warehouse-ui` is designed for industrial warehouse operations where operators, technicians, and auditors require low-latency, error-resilient, and unambiguous spatial and state monitoring.

---

## 2. Component Hierarchy & Flow

```mermaid
graph TD
    App[App.tsx / Router] --> AuthProvider[AuthContext.tsx]
    AuthProvider --> LoginPage[LoginPage.tsx]
    AuthProvider --> Layout[Layout.tsx]
    Layout --> Sidebar[Sidebar.tsx]
    Layout --> Navbar[Navbar.tsx]
    Layout --> DashboardPage[DashboardPage.tsx]
    Layout --> WarehouseMapPage[WarehouseMapPage.tsx]
    Layout --> ShuttleStatusPage[ShuttleStatusPage.tsx]
    Layout --> AuditorDashboardPage[AuditorDashboardPage.tsx]
    Layout --> UserManagementPage[UserManagementPage.tsx]

    WarehouseMapPage --> WarehouseGrid[WarehouseGrid.tsx]
    WarehouseMapPage --> CellDetailModal[CellDetailModal.tsx]
    WarehouseMapPage --> LoadPalletDialog[LoadPalletDialog.tsx]
    WarehouseMapPage --> UnloadConfirmDialog[UnloadConfirmDialog.tsx]
```

---

## 3. State Management & API Communication

1. **Authentication Context (`AuthContext.tsx`)**:
   - Manages authenticated user identity, role, and auth token.
   - Token is persisted in `localStorage` for session survivability across page refreshes.
   - Convenience role checks (`isAdmin`, `isAuditor`, `isTechnician`, `canLoadUnload`, `canManageUsers`, `canViewAuditorDashboard`) encapsulate authorization logic across the UI.

2. **API Client (`api/client.ts`)**:
   - Single configured Axios instance pointing to `VITE_API_BASE_URL`.
   - Request Interceptor: Automatically attaches `Authorization: Token <token>` header if a token exists.
   - Response Interceptor: Intercepts `401 Unauthorized` responses and automatically clears obsolete credentials, redirecting to `/login`.

3. **Multi-Operator Synchronization (5-Second Polling)**:
   - In `WarehouseMapPage.tsx`, an active polling interval executes every 5000ms.
   - Background fetch updates state seamlessly without jarring loading skeletons.
   - If a cell inspection modal is open, its selected location state is kept synchronized with incoming background data.

---

## 4. Role-Based Access Control (RBAC) Matrix

| Feature / Screen | Admin | Technician | Auditor |
|---|:---:|:---:|:---:|
| Operational Dashboard (`/`) | ✅ | ✅ | ✅ |
| 5×5 Warehouse Spatial Grid (`/map`) | ✅ | ✅ | ✅ (Read-Only) |
| Pallet Loading Dialog | ✅ | ✅ | ❌ (Hidden) |
| Pallet Unloading Confirmation | ✅ | ✅ | ❌ (Hidden) |
| Shuttle Telemetry Monitor (`/shuttle`) | ✅ | ✅ | ✅ |
| Auditor 7-Day Charts & Audit Logs (`/auditor`) | ✅ | ❌ | ✅ |
| Operator & User Management (`/users`) | ✅ | ❌ (Hidden & Blocked) | ❌ (Hidden & Blocked) |

---

## 5. UI/UX Design System & Accessibility

1. **Spatial Visual Clarity**:
   - 5×5 grid is strictly indexed by Columns A–E and Rows 1–5.
   - **Cell A1** has a distinct amber border and "TRANSFER POINT" badge, clearly indicating it is a non-storage transit buffer.
   - Free cells use emerald tint (`bg-emerald-50`, border `border-emerald-300`).
   - Occupied cells use rose tint (`bg-rose-50`, border `border-rose-300`) with high-contrast pallet numbers and product labels.

2. **Defensive Form Interactions**:
   - All forms have immediate input validation (e.g. positive integers for pallet quantity, non-empty SKU, transfer point prohibition).
   - Unloading requires an explicit confirmation modal displaying pallet details to prevent accidental clicks.

3. **Accessibility & Test Automation**:
   - Semantic HTML elements (`<main>`, `<aside>`, `<nav>`, `<table>`).
   - Dedicated `data-testid` attributes on interactive elements (inputs, action buttons, table cells, dialogs) enabling fast, reliable Playwright end-to-end tests without brittle text matches.
