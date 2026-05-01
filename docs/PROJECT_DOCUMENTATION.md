# Team Task Manager - Full Documentation

## 1. Overview
Team Task Manager is a full-stack collaborative app for teams to plan projects, assign tasks, and monitor execution. It supports role-based access (Admin/Member), JWT auth with refresh flow, project membership management, task lifecycle management, dashboard analytics, and CSV exports for managers.

## 2. Architecture
- Frontend: React + Vite (`frontend/`)
- Backend: Node.js + Express (`backend/`)
- Database: MongoDB via Mongoose
- API style: REST, versioned under `/api/v1`

## 3. Core Features
### Authentication
- Signup/Login
- Access token + refresh token
- Logout + refresh endpoint
- Email verification endpoint
- Password reset request/reset endpoint
- Login lockout after repeated failed attempts

### Project Management
- Create/Update/Delete project
- Add/Remove members
- Role checks (`Admin`, `Member`)

### Task Management
- Create, list, update, delete tasks
- Status transitions
- Search/filter/pagination
- Attachments, checklist, tags, comments/activity

### Dashboard
- Total tasks
- Tasks by status
- Tasks per user
- Overdue tasks

### Exports (CSV)
- Tasks export
- Users export
- Analytics export

## 4. API Endpoints (high-level)
### Auth
- `POST /api/v1/auth/signup`
- `POST /api/v1/auth/login`
- `POST /api/v1/auth/refresh`
- `POST /api/v1/auth/logout`
- `POST /api/v1/auth/verify-email`
- `POST /api/v1/auth/request-password-reset`
- `POST /api/v1/auth/reset-password`
- `GET /api/v1/auth/me`

### Projects
- `GET /api/v1/projects`
- `POST /api/v1/projects`
- `PUT /api/v1/projects/:projectId`
- `DELETE /api/v1/projects/:projectId`
- `POST /api/v1/projects/:projectId/members`
- `DELETE /api/v1/projects/:projectId/members/:userId`

### Tasks
- `GET /api/v1/tasks/project/:projectId`
- `POST /api/v1/tasks`
- `PUT /api/v1/tasks/:taskId`
- `PATCH /api/v1/tasks/:taskId/status`
- `DELETE /api/v1/tasks/:taskId`
- `POST /api/v1/tasks/:taskId/comments`
- `POST /api/v1/tasks/:taskId/attachments`
- `PUT /api/v1/tasks/:taskId/checklist`

### Dashboard
- `GET /api/v1/dashboard`

### Exports
- `GET /api/v1/exports/tasks`
- `GET /api/v1/exports/users`
- `GET /api/v1/exports/analytics`

## 5. Security and Validation
- Helmet
- CORS control
- Rate limiting
- Request payload sanitization
- Express-validator rules on major endpoints
- Unified error response contract with machine-readable error codes

## 6. Data Model Summary
### User
- identity fields
- lockout counters
- refresh token hash
- verification/reset token fields

### Project
- metadata
- creator
- member list with roles

### Task
- core task fields
- relations (project, assignee, creator)
- tags/checklist/attachments/comments

## 7. Frontend UX Structure
- Route-level navigation (`/projects/:projectId`)
- Auth page with validation feedback
- Dashboard orchestration page
- Modular sections:
  - Projects list/creation
  - Project members management
  - Tasks board with edit modal, filter, pagination
  - Metrics cards

## 8. Setup
### Backend
1. `cd backend`
2. `cp .env.example .env`
3. set env vars
4. `npm install`
5. `npm run dev`

### Frontend
1. `cd frontend`
2. `cp .env.example .env`
3. set `VITE_API_URL`
4. `npm install`
5. `npm run dev`

## 9. Deployment
- Recommended target: Railway
- Deploy backend and frontend as separate services
- Configure backend env and frontend API URL
- Validate with `/api/health`, auth flow, and task/project operations

## 10. CI
- GitHub Actions workflow `.github/workflows/ci.yml`
- Backend: install + tests
- Frontend: install + build

## 11. Flow Verification Checklist
- Signup/Login
- Create project
- Add member
- Create/update task
- View dashboard metrics
- Export tasks/users/analytics

## 12. Manager Reporting (what to export in real world)
- Portfolio status by project
- Team load/capacity by assignee
- Overdue and risk task list
- Completion trend snapshots
- User governance and verification status

## 13. Known Gaps / Future Roadmap
- Real email provider integration (SendGrid/SES)
- 2FA for admin accounts
- Device-level refresh token session management
- Notification center (in-app/email)
- XLSX exports with multi-sheet formatting
- Audit logs persisted for compliance
