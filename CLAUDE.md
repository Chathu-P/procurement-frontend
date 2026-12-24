# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm install
cp .env.example .env        # VITE_USE_MOCKS=true runs entirely on MSW mock data
npm run dev                 # Vite dev server on :5173
npm run type-check          # tsc --noEmit (strict, noUncheckedIndexedAccess)
npm run lint                # ESLint
npm run test                # Vitest, all tests (jsdom)
npx vitest run src/tests/dashboard.test.tsx     # single file
npx vitest run -t "permission guard"            # by test name
npm run build
npm run format              # Prettier over src, vite.config.ts, eslint.config.js
```

There are two Vite configs. `vite.config.ts` holds the Vitest setup (jsdom, `src/tests/setup.ts`), and Vitest loads it. `vite dev`/`vite build` prefer `vite.config.js` (bare React plugin) when both exist. Keep that in mind before changing build/server config. Put any change in `vite.config.ts`, and consider deleting the `.js` copy.

## Demo / mock mode

With `VITE_USE_MOCKS=true`, `src/main.tsx` starts the MSW browser worker before rendering. All backend behaviour then comes from `src/mocks/handlers.ts`, which holds in-memory stores seeded from `src/mocks/data/*Fixtures.ts` (accounts in `userFixtures.ts`; the dashboard response is computed per user by `dashboardBuilder.ts`); a page reload resets them. The handlers hard-code `/api/...` paths, so they match only while `VITE_API_BASE_URL` is `/api`. Every new API call needs a matching handler here.

Seeded logins (password `University!2026`). Each account exercises a different permission set:
- `aisha.perera@university.edu`: System Administrator; the only account with both `USER_CREATE` and `PERMISSION_ASSIGN`
- `pcchair.saman@…`, `sab.chamara@…`, `ma.kasun@…`, `evaluator.nadeesha@…`, `applicant.kavindi@…`, `hod.nimal@…`, `dean.lalith@…`: one account per role
- `empty.dashboard@…` (empty state), `locked@…` (locked error)

## Architecture

- `src/app`: provider stack (`AppProviders`: Theme → Toast → Confirm → React Query → Auth → IdleTimeout → Router), layout/nav (`AppLayout`), and all routes in `router.tsx`.
- `src/features/<feature>`: feature modules (`api`, `components`, `hooks`, `pages`, `schemas`, `types`). To add a feature, create the module and register its routes and permission guards in `src/app/router.tsx`.
- `src/shared`: Axios client, shared contexts, theme, `i18n/strings.ts` (UI string constants), auth types, permission catalogue.

**Access control is permission-based, not role-based.** Users carry a flat list of `PermissionCode`s (`src/shared/types/auth.ts`, with metadata in `src/shared/utils/permissions.ts`). The 43 codes and 8 role templates come from the "Roles and Permissions Matrix" proposal; `rolesMatrix.test.ts` pins them. A user also stores one `role` (`RoleCode`), which is a display label and pre-fills permissions in the admin UI; never gate anything on it. Workflow phase visibility is derived from permissions in `shared/utils/workflowAccess.ts` (`canAccessPhase`, `canActOnWorkflow` for read-only HOD/Dean). Routes use `RequirePermission` (one code) or `RequirePermissions` (all codes required), which redirect to `/403`. Components check `useAuth().hasPermission(...)` to hide actions. Creating a user requires both `USER_CREATE` and `PERMISSION_ASSIGN`. Admins cannot edit their own permissions or suspend themselves; other separation-of-duties rules are left to the backend.

**Auth/token handling.** `AuthContext` stores the user in React state. The access token is a module variable inside `shared/api/axiosClient.ts` (`setAccessToken`), and the request interceptor attaches it as a Bearer header. Tokens are kept in memory only and never persisted. A reload logs the user out by design. A 401 clears the token. Login and logout call `queryClient.clear()`. Password setup/reset tokens are read only from the `#token=` URL fragment. Admins never set passwords. Creating a user sends only details + `permissionIds`, and the backend emails a `/set-password#token=…` link so the user sets their own password. An admin credential reset works the same way: `POST /admin/users/:id/reset-password` has no body, and the backend emails a `/reset-password#token=…` link. There is no forced password-change prompt after login; users change their password voluntarily from the profile page.

**Procurement workflow.** One page, `features/workflow/pages/WorkflowPhasePage.tsx`, renders all six phases through `/workflow/:phase` (1 Request → 2 Review/approval → 3 Supplier quotations → 4 Verify/review → 5 Evaluate/decide → 6 Completion). A `ProcurementRequest` carries its own `phase`. Actions in the dialogs and `RequestDetailDrawer` call `workflowApi.ts`. The MSW handlers implement the phase transitions (budget, review, quotations, verification, evaluation, inspection, comments). Quotations follow a verification lifecycle (`DRAFT_UNVERIFIED → PENDING_VERIFICATION → VERIFIED | DISCREPANCY_FLAGGED` (Management Assistant enters, Senior Assistant Bursar verifies)) with per-field verification outcomes.

**Data fetching.** Feature `api/*.ts` modules call the shared `apiClient` and React Query wraps them (defaults: `retry: 1`, `staleTime: 30s`). The dashboard overview loads from a single `/dashboard/overview` request, and the response depends on the user's permissions.

## Conventions

- UI uses MUI v7 + Emotion. Forms use react-hook-form + zod (v4) schemas under `features/*/schemas`.
- Each context is split across three files: `XContext.tsx` (provider), `xContextInstance.ts` (the `createContext` object), `useX.ts` (hook). The split keeps `react-refresh/only-export-components` lint happy. Tests render the instance directly with a stub value (see `src/tests/permissionGuard.test.tsx`).
- Render user content as text/React elements only and never inject HTML. Deployment expects a strict CSP (see README).
- Unused args must be prefixed with `_` (ESLint rule).
