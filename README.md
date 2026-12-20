# University Procurement Frontend

Production-oriented React/TypeScript frontend for a university procurement management system.

## Setup

```bash
npm install
cp .env.example .env
npm run dev
```

Use the demo password `University!2026` with one of these seeded accounts:

Examples:

- `aisha.perera@university.edu` - administrator with user creation and permission assignment access
- `nimal.fernando@university.edu` - user-view-only account for access-control testing
- `applicant.kavindi@university.edu` - request and technical-comment actions
- `committee.saman@university.edu` - review, budget-check, and approval actions
- `procurement.chamara@university.edu` - quotation verification and completion actions
- `dataentry.kasun@university.edu` - supplier directory, postal quotation upload, manual draft entry, and send-to-applicant actions
- `evaluator.nadeesha@university.edu` - technical evaluation actions
- `empty.dashboard@university.edu` - dashboard empty state
- `locked@university.edu` - locked-account mock error
- `force-change@university.edu` - forced password change without admin permissions

Only the administrator has both `USER_CREATE` and `PERMISSION_ASSIGN`. User creation is hidden and blocked unless both permissions are present.
The `MOCK_*` workflow permission codes only support frontend demonstration and are not the finalized backend permission catalogue.
Administrators enter a temporary password when creating a user; mock-created accounts are held in memory only and are flagged to change that password after login. The user can skip the prompt and update it later from their profile. No user role is stored or displayed; profile permissions are the direct permissions returned for that account.
The create-user request sends `initialPassword` and `mustChangePassword: true`; the production backend must hash the password, enforce the first-login flag, and never return the password in responses.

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
