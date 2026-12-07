# POD Business AI (printn)

An owner-controlled AI workspace for running a print-on-demand business.
Python FastAPI backend, Supabase (PostgREST) for hosted data, and a fast,
animated single-page frontend with no build step.

## What's included

- **Overview**: business KPIs, revenue and profit chart from dated orders, product pipeline, order status split, top products, recent activity, and an AI CEO rail. Every figure comes from records in the workspace.
- **Products**: create, edit, search, filter, lifecycle moves, metrics entry, archive requests (approval-gated), and deletion rules.
- **Orders**: record orders, update status inline, and see per-order profit.
- **AI Workforce**: ten specialist roles, with a task runner that returns drafts through the configured model router.
- **AI CEO**: chat grounded in workspace data, with persistent history.
- **Finance**: profit estimator and business snapshot.
- **Analytics**: metric coverage and top products.
- **Approval Centre**: request and decide owner approvals. Decisions never execute external actions.
- **Activity Log**: audit trail.
- **Settings**: account, role, and live system status.
- **Modules awaiting data sources** (Sales Channels, Inventory, Design Studio, Research, Marketing, Automation): clear "connect to activate" screens. No fabricated data.

## Run locally

```bash
python -m venv .venv
source .venv/bin/activate          # Windows: .\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env
uvicorn backend.main:app --reload
```

Open http://127.0.0.1:8000. API docs: http://127.0.0.1:8000/docs

Without `SUPABASE_URL` and `SUPABASE_SECRET_KEY`, the app uses local SQLite (`DATABASE_PATH`). With `OWNER_PASSWORD` and `SESSION_SECRET` set, it requires sign-in.

## Supabase

1. Project Settings → API Keys: copy the Project URL to `SUPABASE_URL` and a server-side secret key (`sb_secret_...`) to `SUPABASE_SECRET_KEY`.
2. Create the tables `products`, `orders`, `approvals`, `audit_log` and `agent_runs` in the SQL Editor. The app does not run DDL.
3. Restart the backend. The startup check verifies access to all five tables.

The secret key is server-side only. It never reaches the browser.

## Owner authentication

- Hosted mode refuses to start without `OWNER_PASSWORD` and `SESSION_SECRET`.
- Sessions use a signed, expiring, HttpOnly, SameSite=Strict cookie.
- `OWNER_ROLE`: `owner` (full access), `operator` (business operations, no admin decisions), or `viewer` (read-only).
- Set `APP_ENV=production` behind HTTPS so the cookie is Secure.

## Optional AI model

Set `NVIDIA_API_KEY`. Without it, roles return structured templates and the CEO runs in safe-advisor mode.

## Tests

```bash
pytest -q
```

Backend API, storage, Supabase layer, and static frontend smoke tests.

## Safety model

Publishing is blocked until a verified marketplace integration and explicit owner approval exist. Archiving creates an approval request. The Approval Centre records decisions only.

## Project layout

```
backend/   FastAPI app, storage (SQLite / Supabase), AI roles and model router
frontend/  index.html, styles.css (design system), app.js (SPA)
tests/     pytest suite
docs/      roadmap
```
