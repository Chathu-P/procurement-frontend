# University Procurement Frontend

Production-oriented React/TypeScript frontend for a university procurement management system.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Use the demo password `University!2026` with one of these seeded accounts (one per role):

- `aisha.perera@university.edu` - System Administrator (all permissions except `AUDIT_VIEW`)
- `pcchair.saman@university.edu` - Procurement Committee Chair (committee review, decisions, recall)
- `sab.chamara@university.edu` - Senior Assistant Bursar (budget check, suppliers, RFQs, quotation verification, PO)
- `ma.kasun@university.edu` - Management Assistant (quotation upload/entry, submit for verification)
- `evaluator.nadeesha@university.edu` - Technical Evaluator (technical evaluation, inspection)
- `applicant.kavindi@university.edu` - Applicant (Requester) (own requests, technical comments, acceptance report)
- `hod.nimal@university.edu` - Head of Department (read-only department view)
- `dean.lalith@university.edu` - Dean (read-only faculty view; placeholder demo name)
- `empty.dashboard@university.edu` - dashboard empty state
- `locked@university.edu` - locked-account mock error

Roles and permissions follow the "Roles and Permissions Matrix - Proposal" (Draft v0.1). Each user stores one role (`role`: `SYSTEM_ADMIN`, `PC_CHAIR`, `SAB`, `MA`, `TECH_EVALUATOR`, `APPLICANT`, `HOD`, `DEAN`) that is shown in the UI, but access is decided only by the user's permission codes. Choosing a role in the admin screens pre-fills that role's permissions, which stay adjustable. Only the administrator has both `USER_CREATE` and `PERMISSION_ASSIGN`, and user creation is hidden and blocked unless both are present. Admins cannot change their own permissions or suspend themselves. Separation-of-duties rules other than these are expected to be enforced by the backend.
Administrators do not set a password when creating a user. The create-user request sends only the user details, `role` and `permissionIds`. The backend creates a single-use setup token and emails the user a link to `/set-password#token=<token>`, where they choose their own password. Until then the account stays `SETUP_PENDING`. An admin password reset works the same way: `POST /admin/users/{id}/reset-password` has no body, and the backend emails a `/reset-password#token=<token>` link. In mock mode, created accounts are held in memory and cannot sign in, because no setup email is sent. A reset on a seeded demo account keeps its demo password so the account stays usable. The profile shows the stored role and the direct permissions returned for that account.

## Scripts

- `npm run dev` - start Vite
- `npm run type-check` - strict TypeScript check
- `npm run lint` - ESLint
- `npm run test` - Vitest
- `npm run build` - production build
- `npm run preview` - preview the build
- `npm run format` - format source files

## Environment

- `VITE_API_BASE_URL` - REST API base URL, default `/api`
- `VITE_USE_MOCKS` - set `true` to enable MSW mock data

## Security

- Access tokens are held in memory only and are never persisted.
- Password setup tokens are accepted only in the `#token=` URL fragment.
- Add a CSP header in deployment, for example:
  `default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'`
- Set `Referrer-Policy: strict-origin-when-cross-origin` on all responses.
- Render user content as text/React elements; never inject HTML.

## Architecture

Feature modules live under `src/features`. The permission-driven dashboard is in `src/features/dashboard`; its overview uses one API request through the shared Axios client. Shared UI, API, theme, types and utilities live under `src/shared`. Application providers, layouts and routing live under `src/app`. MSW handlers and fixtures live under `src/mocks`.

To add a feature module, create `api`, `components`, `hooks`, `pages`, `schemas`, and `types` folders inside `src/features/<feature>`, then register routes and permission guards in `src/app/router.tsx`.
