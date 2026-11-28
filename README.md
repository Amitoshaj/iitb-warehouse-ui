# IIT Bombay Warehouse Management System (Frontend UI)

An enterprise-grade, responsive Single Page Application (SPA) engineered for the **IIT Bombay Full-Stack Software Engineer Technical Assessment**. This frontend interfaces directly with the `iitb-warehouse-api` backend to deliver real-time warehouse monitoring, autonomous shuttle telemetry, 5×5 spatial grid visualization, transactional pallet operations, and Role-Based Access Control (RBAC).

---

## 🚀 Key Features

1. **5×5 Spatial Warehouse Grid**:
   - Visual 2D interactive grid with 25 distinct cells (Rows 1–5, Columns A–E).
   - Dedicated transfer point at cell **A1** (yellow warning border, non-storage buffer).
   - Real-time cell state indicators: Free (green badge) and Occupied (red badge with SKU & pallet number).
   - Cell inspection modal displaying pallet metadata, timestamp, barcode, and operational actions.
   - Automatic 5-second polling interval for multi-operator synchronized updates.

2. **Transactional Pallet Operations**:
   - Technician & Admin loading dialog with input validation, quantity limits, and automatic transfer point exclusion.
   - Safe unloading confirmation modal with pallet metadata verification.
   - Immediate visual feedback toasts and instant grid synchronization.

3. **Autonomous Shuttle Telemetry**:
   - Real-time battery indicator with visual health alerts (normal, low, charging).
   - Current operating status: `IDLE`, `MOVING`, `CHARGING`, `MAINTENANCE`.
   - Grid coordinates tracker and active load status.
   - Live activity timeline showing recent transit and storage operations.

4. **Auditor Historical Analytics**:
   - 7-day rolling occupancy trend chart powered by Recharts.
   - System audit logs table showing operator actions, timestamps, and resource targets.
   - Read-only protection preventing accidental inventory alterations.

5. **Operator & User Administration (Admin Only)**:
   - User creation modal with role assignment (`ADMIN`, `AUDITOR`, `TECHNICIAN`).
   - Role management and operator password reset interface.
   - Self-deletion guard preventing administrator lockout.

---

## 🛠️ Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Framework** | React 18 + TypeScript | Component-driven architecture with compile-time type safety |
| **Build Tool** | Vite 5 | Rapid HMR and optimized production bundling |
| **Styling** | Tailwind CSS | Utility-first, responsive, and accessible styling |
| **Icons** | Lucide React | Consistent, modern visual icons |
| **Charts** | Recharts | SVG-based responsive data visualization |
| **HTTP Client** | Axios | REST client with auth token interceptors and error normalization |
| **Routing** | React Router DOM v6 | Client-side routing with role-based route protection |
| **Testing** | Playwright (Chromium) | Robust End-to-End browser test automation |

---

## 📋 Evaluation Demo Credentials

The database comes pre-seeded with three operational demo accounts:

| Username | Password | Role | Permissions |
|---|---|---|---|
| `demo_admin` | `Admin@12345` | **ADMIN** | Full system control, user management, loading, unloading |
| `demo_auditor` | `Auditor@12345` | **AUDITOR** | Read-only inspection, 7-day analytics, audit logs |
| `demo_technician` | `Tech@12345` | **TECHNICIAN** | 5×5 map operations, pallet loading, pallet unloading |

---

## ⚙️ Environment Configuration

Copy `.env.example` to `.env` to configure local variables:

```bash
cp .env.example .env
```

| Variable | Default Value | Description |
|---|---|---|
| `VITE_API_BASE_URL` | `http://127.0.0.1:8000` | Target URL of the Django REST Framework API |
| `PORT` | `3000` | Local port for development and preview servers |
| `HOST` | `0.0.0.0` | Bind host address |
| `UI_BASE_URL` | `http://127.0.0.1:3000` | Base URL used by Playwright E2E runner |

---

## 📦 Getting Started

### 1. Prerequisites
- Node.js `v18.0.0+` or `v20.0.0+`
- npm `v9.0.0+`

### 2. Installation
```bash
npm install
```

### 3. Development Server
```bash
npm run dev
# The UI will be available at http://localhost:3000
```

### 4. Production Build & Preview
```bash
npm run build
npm run preview
```

---

## 🧪 End-to-End (E2E) Testing with Playwright

The project includes 10 comprehensive Playwright automated tests covering authentication, spatial grid rendering, pallet operations, role restrictions, and operator administration.

### Run All E2E Tests:
```bash
# Ensure both backend (port 8000) and frontend (port 3000) are running
npm test
```

### Playwright Test Coverage (10/10 Passed):
1. `tests/e2e/auth.spec.ts`:
   - Rejects invalid credentials with error alert.
   - Authenticates `demo_admin` and confirms Admin privileges.
   - Authenticates `demo_technician` and verifies technician access.
   - Authenticates `demo_auditor` and redirects to auditor dashboard.
2. `tests/e2e/warehouse_map.spec.ts`:
   - Validates 25 cells (5×5 grid) with A1 as the dedicated transfer point.
   - Opens `CellDetailModal` on cell click with full pallet metadata.
   - Validates manual sync button without full page reload.
3. `tests/e2e/pallet_load_unload.spec.ts`:
   - Completes full load-and-unload transaction cycle.
   - Confirms cell turns occupied (red) upon load, and free (green) upon unload.
4. `tests/e2e/role_restrictions.spec.ts`:
   - Enforces read-only permissions for Auditor.
   - Verifies Load/Unload buttons and User Management link are omitted.
5. `tests/e2e/user_management.spec.ts`:
   - Admin creates a new operator and confirms immediate table listing.

Test results are recorded to `test-results/results.json`.

---

## 🏛️ Project Directory Structure

```text
iitb-warehouse-ui/
├── public/                 # Static public assets
├── src/
│   ├── api/                # Axios client and typed API endpoint definitions
│   │   ├── client.ts       # Axios instance with auth interceptor
│   │   └── endpoints.ts    # REST endpoints (auth, warehouse, pallets, shuttle, users)
│   ├── components/         # Reusable presentation and dialog components
│   │   ├── CellDetailModal.tsx     # Pallet inspection dialog
│   │   ├── Layout.tsx              # Application layout container
│   │   ├── LoadPalletDialog.tsx    # Pallet loading modal with validations
│   │   ├── Navbar.tsx              # Top operational banner
│   │   ├── Sidebar.tsx             # Role-aware navigation sidebar
│   │   ├── UnloadConfirmDialog.tsx # Safe pallet unloading modal
│   │   └── WarehouseGrid.tsx       # 5x5 interactive spatial grid
│   ├── context/            # React context providers
│   │   └── AuthContext.tsx # User session, token persistence, role helpers
│   ├── pages/              # Route view pages
│   │   ├── AuditorDashboardPage.tsx# 7-day charts and audit logs
│   │   ├── DashboardPage.tsx       # System overview & telemetry KPIs
│   │   ├── LoginPage.tsx           # Operational login screen
│   │   ├── ShuttleStatusPage.tsx   # AGV shuttle battery and telemetry
│   │   ├── UserManagementPage.tsx  # Operator administration (Admin only)
│   │   └── WarehouseMapPage.tsx    # 5x5 spatial grid screen with sync
│   ├── types/              # TypeScript domain interfaces and types
│   │   └── index.ts
│   ├── App.tsx             # Route definitions and protected route wrappers
│   └── main.tsx            # Application entrypoint
├── tests/
│   └── e2e/                # Playwright end-to-end test suites
├── playwright.config.ts    # Playwright test runner configuration
├── tailwind.config.js      # Tailwind CSS configuration
├── tsconfig.json           # TypeScript strict compiler configuration
└── vite.config.ts          # Vite build and dev server configuration
```
