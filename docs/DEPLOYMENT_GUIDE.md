# Step-by-Step Deployment Guide (Railway)

This guide deploys backend and frontend as separate Railway services.

## 0) Prerequisites
- GitHub repo with this code
- Railway account
- MongoDB service via Railway plugin

## 1) Prepare Environment Variables
### Backend required
- `MONGODB_URI`
- `JWT_SECRET`
- `JWT_EXPIRES_IN` (example: `15m`)
- `CORS_ORIGIN` (frontend URL)
- `PORT` (Railway sets automatically)

### Frontend required
- `VITE_API_URL` (example: `https://<backend-domain>/api/v1`)

## 2) Deploy Backend Service
1. Open Railway dashboard → **New Project**.
2. Choose **Deploy from GitHub Repo** and select this repository.
3. Create a service from the `backend/` directory.
4. Add a MongoDB plugin/service in the same Railway project.
5. Copy Mongo connection string into `MONGODB_URI` env var.
6. Add remaining backend env vars (`JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN`).
7. Confirm backend start command is `npm start`.
8. Deploy and wait until status is healthy.
9. Open `https://<backend-domain>/api/health` and confirm `ok: true` + `dbReady: true`.

## 3) Deploy Frontend Service
1. In same Railway project, create another service from `frontend/` directory.
2. Set frontend env var:
   - `VITE_API_URL=https://<backend-domain>/api/v1`
3. Build command: `npm run build`
4. Start command: `npm run preview -- --host 0.0.0.0 --port $PORT`
5. Deploy and open generated frontend domain.

## 4) Post-Deployment Configuration
1. Set backend `CORS_ORIGIN` to exact frontend domain.
2. Redeploy backend if `CORS_ORIGIN` changed.
3. Keep `JWT_SECRET` long/random and rotate periodically.

## 5) Critical Flow Verification (Production Smoke Test)
1. Signup user account
2. Login
3. Create project
4. Add member
5. Create task
6. Update task status
7. View dashboard metrics
8. Export CSV reports:
   - `/api/v1/exports/tasks`
   - `/api/v1/exports/users`
   - `/api/v1/exports/analytics`

## 6) Troubleshooting
### `401 Invalid token`
- Ensure Authorization header is `Bearer <token>`.
- Ensure frontend is pointing to correct backend URL.

### CORS errors
- Confirm `CORS_ORIGIN` exactly matches frontend domain.
- Redeploy backend after changing env vars.

### Health endpoint returns `503`
- MongoDB is not connected (`dbReady: false`).
- Recheck `MONGODB_URI` and Mongo service status.

### Frontend cannot call API
- Verify `VITE_API_URL` uses `/api/v1` suffix.
- Rebuild/redeploy frontend after env var update.

## 7) Recommended Production Hardening After Go-Live
- Add error monitoring (Sentry/Logtail).
- Add uptime monitor on `/api/health`.
- Add scheduled backup/restore validation for Mongo.
- Enable strict branch protection + required CI checks.
