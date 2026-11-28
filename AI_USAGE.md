# AI Usage & Engineering Methodology

## 1. Transparency Disclosure
In accordance with modern engineering evaluation standards, this project was developed using **Antigravity** (Google DeepMind agentic coding assistant) acting as a pair programming companion.

---

## 2. AI-Assisted Architecture & Workflow

1. **End-to-End System Design**:
   - Designed dual-repository structure (`iitb-warehouse-api` and `iitb-warehouse-ui`) to guarantee clean separation of concerns and independent deployment readiness.
   - Established complete schema definitions, relational constraints, and API contract specifications before code implementation.

2. **Defensive Concurrency & Transaction Modeling**:
   - Formulated Django ORM `select_for_update` transactional locking to prevent race conditions during concurrent pallet loads and unloads.
   - Designed 5-second polling architecture on the frontend to maintain synchronized multi-user state.

3. **Iterative Debugging & Quality Assurance**:
   - **TypeScript Strictness**: Resolved TS6133 unused variables and imports during production build (`tsc && vite build`).
   - **E2E Test Hardening**: Addressed Playwright strict-mode locator ambiguities by scoping table locators and adding deterministic `data-testid` attributes.
   - **Verification**: Ran full test suites locally:
     - Backend: **20/20 unit tests passed** in Django (`manage.py test`).
     - Frontend: **10/10 end-to-end tests passed** in Playwright (`npm test`).

---

## 3. Human Oversight & Engineering Principles
- **No Mock Testing**: All tests run against live server processes with SQLite transactions and headless Chromium browser automation.
- **Security First**: No hardcoded secrets; environment variables documented in `.env.example`.
- **Reproducibility**: Clear setup instructions, deterministic seed command, and cross-platform compatibility verified on Windows 11.
