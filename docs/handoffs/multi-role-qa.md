# Multi-role QA handoff

## Test environments

- The Playwright runner starts Next.js and the repository mock API on loopback.
  Set `E2E_STRICT_APPLICATION_SERVER=1` to require fresh servers. Each
  role-matrix test has its own browser context. The manual role CI suite gives
  each selected persona a separate runner and mock service.
- Workflow specs share mutable mock fixtures within a project. Keep the full
  suite serial within each mock service. The critical certificate journey uses
  seeded states across stages. Treat its results as UI workflow evidence.
- The Firebase session smoke exercises the application's session service with
  synthetic accounts in disposable Compose. Run
  `python -m app.scripts.smoke_qa_sessions` from `backend/` after the local
  stack is healthy. It verifies separate viewer and applicant identities and
  that logging out of one session leaves the other viewer signed in.

## Gates and evidence

- [Delivery](../../.github/workflows/delivery.yml) runs the unit, integration,
  security, and browser checks for the candidate image. The migration job
  exports default grants from migrated PostgreSQL. Custom grants and resource
  access still depend on the authenticated principal and service policy.
- [Multi-role QA](../../.github/workflows/qa.yml) runs the browser suite
  nightly. Manual suites can select browser journeys, the role matrix, the full
  browser suite, or pre-release quality checks.
- Set `E2E_REPORT_DIRECTORY=playwright-report` before a local Playwright run to
  obtain HTML, JUnit, and JSON. Keep local evidence out of version control. The
  route inventory lists literal navigation references and `RoleGate`
  declarations. Use executed reports for assertions and coverage.
- The matrix samples axe at 390 and 1440 px. Its initial resource-entry budget
  is 32, based on a measured maximum of 26 over two local runs. Navigation
  timings include on-demand compilation. Establish a production-build baseline
  before enforcing a timing budget.

## Session regression

`GET /api/v1/auth/me` reads the user's employee link and setup state using the
same SQLAlchemy session. The setup read participates in a transaction started by
a request dependency. The caller retains transaction ownership. Reads on a fresh
session open and close their own transaction. The account setup test checks both
cases and the Firebase smoke covers the HTTP entry point.
