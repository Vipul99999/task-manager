# Team Task Manager (Full-Stack, Production-Oriented MVP)

A collaborative task-management platform for teams, with role-based access control, project/task workflows, analytics dashboard, and CSV export for managerial reporting.

## Highlights
- Full-stack architecture (React + Express + MongoDB)
- Versioned API (`/api/v1`) with backward-compatible routes
- Auth suite: signup/login/refresh/logout + email verification + password reset
- Role-based project membership (Admin/Member)
- Task management with enriched fields (tags, attachments, checklist, comments)
- Dashboard metrics + export APIs
- Security middleware, validation, OpenAPI contract, and CI pipeline

## Repository Structure
- `frontend/` — React app (Vite)
- `backend/` — Express API + Mongoose models
- `backend/openapi/openapi.yaml` — API contract
- `docs/PROJECT_DOCUMENTATION.md` — complete project documentation
- `.github/workflows/ci.yml` — CI workflow

## Detailed Documentation
For full architecture, endpoint reference, setup, deployment, flow verification, and roadmap, see:

**`docs/PROJECT_DOCUMENTATION.md`**

## Quick Start
### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Frontend
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

## Core API Groups
- Auth: `/api/v1/auth/*`
- Projects: `/api/v1/projects/*`
- Tasks: `/api/v1/tasks/*`
- Dashboard: `/api/v1/dashboard`
- Exports: `/api/v1/exports/*`

## Security & Quality
- Helmet, CORS, rate-limit, sanitize middleware
- Request validation via `express-validator`
- Structured error payloads with error codes
- CI checks for backend tests + frontend build

## Manager Exports (Built-in)
- Tasks export CSV
- Users export CSV
- Analytics export CSV

These CSV outputs are Excel-compatible and ready for business reporting.


## Step-by-Step Deployment (Railway)
For complete deployment instructions, see:

**`docs/DEPLOYMENT_GUIDE.md`**

Quick summary:
1. Deploy backend service from `backend/`.
2. Attach MongoDB and set backend env vars.
3. Verify backend health endpoint.
4. Deploy frontend service from `frontend/`.
5. Set `VITE_API_URL=https://<backend-domain>/api/v1`.
6. Run production smoke test checklist.

## Current Maturity
This is production-oriented MVP quality and deployable for pilot use. For enterprise-grade usage, implement roadmap items in `docs/PROJECT_DOCUMENTATION.md` (email provider integration, 2FA, advanced session controls, audit persistence, notification center).
