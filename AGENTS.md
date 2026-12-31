# Repository Guide for Coding Agents

## Project map

- `frontend/` is the Next.js App Router application. Routes live in `src/app/`;
  feature components live in `src/components/`.
- `backend/` is the FastAPI application. Routers are in `app/api/v1/`, domain
  code in `app/modules/`, workers in `app/workers/`, migrations in
  `alembic/versions/`, and tests in `app/tests/`.
- `contracts/` contains Solidity sources, Foundry tests, and release artifacts.
- `infrastructure/` contains deployment, local-stack, and operational scripts.
  `.github/workflows/` depends on these paths.
- `tests/` contains root repository and operations checks. `docs/` contains
  architecture, specs, runbooks, evidence, and handoffs.

Read [frontend/AGENTS.md](frontend/AGENTS.md) before Next.js changes; its
Next.js rules are generated and include a local documentation requirement. Read
[backend/README.md](backend/README.md) for backend boundaries and commands.

## Tinh Hoa Việt 2.0 modernization

- Start every modernization session by reading the
  [master plan](docs/modernization/MASTER_PLAN.md),
  [backlog](docs/modernization/TASKS.md),
  [progress and blockers](docs/modernization/PROGRESS.md) and
  [decision log](docs/modernization/DECISIONS.md). Check the baseline against
  Git. Flag missing evidence or approvals before dependent work.
- Choose the highest-priority task with satisfied dependencies. Check its
  acceptance criteria first. After each task or milestone, update task status,
  progress, test results, evidence links, blockers and any technical decisions.
  Keep the stable THV2 task ID, reconcile status counts and link
  [sanitized evidence](docs/modernization/evidence/README.md). Mark DONE only
  when evidence covers every acceptance criterion. DRAFT is not approval.
- Follow the approved [Design System 2.0.0](docs/modernization/design/DESIGN_SYSTEM.md)
  across milestones. Check D04 and the [pilot evidence](docs/modernization/evidence/phase-03.md).
  Before changing the design direction, record the reason, impact and proposal
  in DECISIONS.md and obtain user approval. Preserve the approved baseline.
- Prioritize full product UI/UX redesign and performance engineering. Preserve
  the red and gold identity in
  [the THV design system](docs/thv-design-system.md). Reuse shared tokens and
  components. Avoid generic templates, inconsistent one-offs and unscoped CSS
  overrides. Verify accessibility and affected flows on desktop, tablet, mobile
  and PWA. Use FANOS only as a reference, never integrate it.
- For performance work, compare the same flow before and after under recorded
  conditions. Capture relevant metrics such as LCP, INP, CLS, transfer size, API
  latency and query counts. Explain regressions and missing measurements.
- Keep the current VPS. Do not use Cloudflare. Obtain approval with a rationale
  before adding dependencies, paid services or infrastructure, replacing the
  stack or rewriting the system. Never access, change or deploy to production
  without explicit authorization.
- Preserve business workflows, authorization and data integrity. Use synthetic
  test data and local fixtures. Never test with real secrets, private keys or
  financial data. Exclude secrets from docs, logs, screenshots and commits.

## Local workflow

- Check the remote, branch and working tree first. Preserve all user changes.
  Follow [local setup](README.md#local-development) for pinned runtimes.
- Use `npm run local:bootstrap` for the Docker Compose stack with PostgreSQL and
  Redis. Check it with `npm run local:smoke` and stop with `npm run local:down`.
  For separate processes use `npm --prefix frontend run dev` from root and
  `uvicorn app.main:app --reload` from `backend/`.
- Default to React Server Components in TypeScript. Limit Client Components to
  interactivity and browser APIs. Keep SQLAlchemy transactions in domain
  services and background work in Celery. See
  [infrastructure](infrastructure/README.md) for Nginx and service boundaries.

## Change boundaries

- Search the existing domain before adding a component, utility, route, service,
  script, or document. Reuse an existing module when it already owns the
  behavior.
- Keep public URLs, API contracts, database schema, applied migration history,
  environment-variable names, contract addresses, and deployment paths stable.
- Treat authentication and authorization, payment and webhook handling, wallet
  balances and ledger entries, withdrawals, review decisions, migrations, smart
  contracts, and production configuration as high-risk areas. Prepare a separate
  plan and get approval before changing their behavior or contracts.
- Before moving a path, search static and dynamic imports, aliases, routes,
  asset URLs, tests, CI, deployment scripts, and Markdown links. Update every
  verified reference and run the checks that cover those consumers.
- Keep route handlers at the HTTP boundary and business rules in existing domain
  modules. Follow existing test placement: frontend tests are generally
  colocated; backend tests are centralized under `backend/app/tests/`.

## Verification

Provide appropriate checks and acceptance evidence for every change. Use the
root scripts in `package.json` as the source of truth. Before handing off source
changes, run applicable checks with `npm run format:check`, `npm run lint`,
`npm run typecheck` and `npm --prefix frontend run build`. Use
`npm run test:frontend` for Vitest and `npm run test:backend` for pytest unit
and integration coverage. See [the test plan](docs/TEST_PLAN.md). Run `npm test`
for root, frontend, and backend suites; run `npm run test:e2e` for browser-flow
changes. Use `contracts/README.md` for contract-specific verification.

For deployment or production-configuration changes, also verify the affected
GitHub Actions workflow and the matching `infrastructure/` scripts. Report
checks that could not run and the reason.

## Repository hygiene

- Keep `.env` files, credentials, personal data, caches, build output,
  screenshots from local runs, and test reports out of Git. Never print secret
  values in audit output.
- `docs/handoffs/` and `docs/specs/` use explicit allowlists in `.gitignore`.
  Add an exception only for a durable document that is linked from tracked
  documentation or is a required handoff; verify its Git status afterward.
- Add only the files in scope to Git. Do not use `git add .` or `git add -A` by
  default.
- Do not commit, push, merge, or deploy unless the user explicitly asks.
- Keep runtime and design assets, plans, screenshots, logs, test reports, and
  exported output out of the repository root. Keep required workspace config
  files there.
- Before adding an asset, search for an equivalent and check every reference.
  Keep runtime assets with their owning app; keep design-only source files in
  `docs/design/source-assets/`. Use descriptive lowercase kebab-case names.
- Do not create root `plans/`, `animation-plans/`, or `design-plans/`
  directories. Put durable specifications and design guidance in the existing
  `docs/` structure and update verified links when files move.
- Keep local test output and session-only agent notes out of Git. Update an
  existing durable document when it needs correction; do not add a report just
  to record cleanup work.
