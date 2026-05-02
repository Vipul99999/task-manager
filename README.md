# Team Task Manager

This release expands the MVP into a production-oriented platform baseline.

## Newly implemented areas
1. **Real production auth lifecycle foundations**
   - Email service integration point for verification/reset emails
   - Device/session management (list/revoke sessions)
   - Optional OTP-based 2FA flow for login
   - Breached-password guard + stronger policy path

2. **Authorization & governance depth**
   - Roles expanded to `Admin`, `ProjectManager`, `Member`, `Viewer`
   - Audit log model/middleware foundation

3. **Real-team product depth**
   - Invite-by-email flow with acceptance token/state
   - Notifications model + APIs
   - Tasks support dependencies/blockers, recurring config, threaded comments, checklist, attachments, tags

4. **Analytics/reporting maturity**
   - Export filters (date range/project/status/priority)
   - CSV + TSV (Excel-friendly) output options

5. **Ops/performance foundations**
   - Background scheduler for overdue reminders
   - In-memory cache service stub for heavy endpoints
   - Indexes added on high-frequency task fields

## Important docs
- `docs/PROJECT_DOCUMENTATION.md`
- `docs/DEPLOYMENT_GUIDE.md`

## Notes
- Email provider integration and 2FA are implemented as production-ready stubs; wire to SES/SendGrid and authenticator app provider as next step.
- Integration/E2E scaffolding exists and should be wired to isolated Mongo test pipeline in CI.
