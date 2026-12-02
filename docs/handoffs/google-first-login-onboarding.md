# Google first-login onboarding handoff

**Status:** Implemented; browser E2E verification remains pending.

## Behavior

- An authenticated public account is sent to `/complete-profile` when its
  username or Tinh Hoa Viet password is missing. The verified Google email is
  read-only; only missing fields are requested. A safe `next` destination is
  preserved.
- `GET /api/v1/auth/me` and Firebase exchange responses include `accountSetup`.
  `POST /api/v1/auth/onboarding` requires the authenticated session and CSRF,
  validates the remaining fields, claims the username and stores an Argon2
  password hash atomically.
- Backend application APIs and the frontend dashboard guard enforce completion.
  Status, onboarding and logout remain available. Public accounts without an
  assigned role are still gated; internal roles are excluded.
- Status is derived from existing account fields; no database migration was
  added.

## Main ownership

- Backend state and completion: `backend/app/modules/auth/account_setup.py`
- HTTP contract and dependencies: `backend/app/api/v1/auth.py` and
  `backend/app/modules/auth/`
- Username claim transaction: `backend/app/modules/community/`
- UI and routing: `frontend/src/app/(auth)/complete-profile/` and
  `frontend/src/components/auth/`
- E2E fixture: `frontend/e2e/account-setup.spec.ts` and
  `frontend/e2e/mock-auth-server.mjs`

## Verification

- Backend focused suite: 13 passed, including valid/invalid route CSRF checks;
  Ruff and mypy passed.
- Frontend focused suite: 33 passed; ESLint and `tsc --noEmit --incremental false`
  passed. `npm run typecheck` could not finish because `next typegen` received
  `EPERM` on `frontend/next-env.d.ts`.
- Browser E2E did not reach test execution: Next.js could not acquire its dev
  lockfile (`EPERM`/access denied) on Windows. Rerun the onboarding E2E and
  inspect desktop/mobile rendering when the build directory can be locked. The
  connected preview also timed out opening the route, so visual review is still
  pending. E2E syntax check passed; ESLint reported zero errors and one unrelated
  unused mock-data warning (`demoBankAccount`).
