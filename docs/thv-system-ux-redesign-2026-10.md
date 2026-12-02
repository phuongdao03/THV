# Tinh Hoa Viet: UX audit and redesign plan

Date: 2026-10-07. Scope: authenticated dossier, reviewer, and admin journeys in the Next.js frontend. This is a source audit; usability claims still need observation with real users.

## Objective and constraints

Make each role see its current task, status, and next action without changing authorization, API contracts, dossier state transitions, database schema, or blockchain operations. The backend's versioned dossier type and document rules remain the source of truth. A draft must exist before a file can be attached.

## Current system

- Next.js 16 App Router, React 19, TypeScript, Tailwind 4, semantic theme tokens. TanStack Query loads API data; React Hook Form and Zod validate the creation and review forms.
- Dashboard routes live in `frontend/src/app/(dashboard)`; authentication is checked in its layout and role gates protect dossier, review, and admin routes. `role-workspaces.ts` resolves the entry workspace. Permissions in the navigation are presentation only; server authorization remains authoritative.
- `dossierApi` exposes type discovery, draft creation, detail, evidence attachment, submit/resubmit, versions, and timeline. `reviewApi` exposes assignment list/detail, draft save, and submit. `adminReviewApi` exposes admin queues and decisions. Dossier status is a 16-value backend contract, not a UI-defined workflow.
- Shared surfaces already exist: `dossier-status`, `dossier-workflow-timeline`, `review-workspace`, `five-t-scorecard`, confirmation dialog, buttons, form controls, shell and navigation. Existing behavior includes autosave, preflight document rules, reviewer completion checks, and admin assignment. Preserve these.

## Screen audit

| Role | Screen / route | Purpose | Observed UX issue | Priority | Improvement |
| --- | --- | --- | --- | --- | --- |
| User | Dashboard `/dashboard` | Resume work | Three counts are calculated from the first five dossiers, yet read as totals. Hero can displace the create action when an older dossier needs attention. | P0 | Label sample counts honestly until an aggregate endpoint exists; keep a visible `Nộp hồ sơ mới` action. |
| User | New dossier `/dossiers/new` | Select type and prepare draft | Type, document preflight, title, summary, visibility and every schema field render on one screen. Upload occurs only after draft creation, so the visible three-step journey spans two routes. | P0 | Progressive type → core fields → required schema fields → draft confirmation; then upload → final review → receipt in the existing detail route. Preserve entered data on back/validation errors. |
| User | Dossier detail `/dossiers/[id]` | Upload, submit, track | Preparation steps are present, but status guidance is generic for `NEEDS_SUPPLEMENT`; submit success has no dedicated receipt with code and next step. | P0 | Surface an available request reason from the timeline, add a completion receipt after successful submit, and retain the existing version/history panels under details. |
| User | Dossier list `/dossiers` | Track dossiers | Each row gives status and a next-action sentence; filters and empty state exist. Status-specific action is still a generic detail link for many states. | P1 | Group `Cần bạn xử lý`, `Đang xử lý`, `Hoàn tất`; use action labels matching the status and preserve current pagination. |
| Reviewer | Dashboard `/dashboard` | Find assigned work | Role overview links to `/reviews`, but primary workspace routing points to `/work-allocations`; the two queues compete for attention. | P1 | Make `/reviews` the explicit review entry for staff who can review; keep work allocations for broader tasks. |
| Reviewer | Queue `/reviews` | Pick next assignment | Deadline and action are visible, but no clear today/late priority order is surfaced. List summary API has no applicant name or submitted date. | P1 | Separate overdue/active/completed work using existing status and due date; request extra fields only if product evidence justifies an API addition. |
| Reviewer | Workspace `/reviews/[assignmentId]` | Inspect evidence and submit assessment | Locked evidence, deadline, scorecard and next action exist. The 5T scorecard renders all criteria expanded, followed by findings/checklist, making the form long. | P0 | One criterion at a time or accessible disclosure groups, persistent progress, explicit blockers and final review; retain autosave and submit confirmation. |
| Admin | Portal `/admin` and operations `/admin/dashboard` | Decide today's work | Operations charts and many module cards appear before a direct intake/assignment path. There are two competing overview destinations. | P0 | Lead with dossier stages and actionable queues, then diagnostics. Treat `/admin` as the task hub and `/admin/dashboard` as operational analytics. |
| Admin | Review queue `/admin/reviews` and detail | Assign reviewer, inspect outcome, decide | Queue and decision routes exist but are absent from sidebar navigation; empty/error states do not offer retry or the next useful action. | P0 | Add permission-gated `Tiếp nhận & phân công` navigation, stage tabs, and contextual empty/error actions. |
| Admin | Work allocations, users, HR, certificates, finance, content, audit | Manage supporting operations | Sidebar has a long, mostly flat `Điều hành` group mixing dossier work with HR and settings. | P1/P2 | Group by task: dossier workflow, people, finance, system. Preserve permission filtering and existing routes. |
| All | Shell, statuses, form controls, loading/error states | Orient and recover | Design tokens and many states already exist, but some pages use one-off surfaces and generic recovery copy. | P1 | Share status guidance and state patterns; test keyboard, narrow viewport and contrast on each critical journey. |

## Information architecture

Navigation must expose existing routes according to actual permission, rather than implying a new role or granting access from the client.

```text
User: Tổng quan /dashboard
  → Hồ sơ của tôi /dossiers → Nộp hồ sơ mới /dossiers/new
  → Hồ sơ chi tiết /dossiers/[id] → Bằng xác lập /certificates
  → Thông báo /notifications → Tài khoản /account → Trợ giúp /help

Reviewer: Việc thẩm định /reviews → Phiếu thẩm định /reviews/[assignmentId]
  → Công việc khác /work-allocations → Thông báo /notifications
  → Nhân sự cá nhân (if applicable) → Trợ giúp /help

Admin: Công việc hôm nay /admin
  → Tiếp nhận & phân công /admin/reviews → Hồ sơ /admin/reviews/[dossierId]
  → Theo dõi vận hành /admin/dashboard
  → Công việc /admin/work-allocations → Người dùng & nhân sự
  → Tài chính & phát hành → Nội dung → Báo cáo & lịch sử
```

## Journeys and state contract

### User

1. Select a live dossier type returned by `/dossiers/types`; explain its required fields and files in plain language.
2. Enter core information, then type-specific required information. Keep optional metadata in a secondary section and preserve values between steps.
3. Review the draft information and create the draft with the current `POST /dossiers` contract. Explain that this is not yet submission.
4. Upload files into each server-defined document rule on `/dossiers/[id]`; show accepted MIME types, limit, count, upload state and retry. Keep evidence access rules unchanged.
5. Review title, type, files, visibility and missing requirements. Submit with the current idempotent endpoint. Show a receipt with code, submitted time, resulting status, next step and a link to detail/list. For supplementation use the existing resubmit endpoint.
6. Track a single current stage, meaningful status explanation, requested correction when available, and historical versions under details. Never invent an SLA.

### Reviewer

1. Open assigned or in-progress work from `/reviews`; show due date and the direct `Thẩm định` action.
2. In the workspace, identify dossier and locked version, inspect evidence, complete any required evidence assessments, rubric gates and 5T criteria.
3. Show criterion progress and first blocking item. Keep applicant feedback separate from private notes. Save the validated draft, confirm irreversible submission, then show submitted state.

### Admin

1. Open `/admin` and see actionable counts or queues first: newly submitted/precheck, assignment needed, reviews in progress, decision needed, payment/issuance exceptions.
2. Open `/admin/reviews` to route a dossier to a reviewer using current permissions and transitions. Admin does not write the reviewer's assessment.
3. Read submitted reviewer reports and make the existing final decision. Payment, signing, certificate and publication remain separate existing steps; the UI presents them in order and links to the responsible workspace.

## State and component rules

- Preserve all 16 dossier statuses and five reviewer assignment statuses. Centralize label, semantic tone, description and next action in one presenter reused by dashboard, list and detail. A badge alone never explains `NEEDS_SUPPLEMENT`.
- Keep `DossierStatusBadge`, `DossierWorkflowTimeline`, button/form/dialog primitives, query keys and current validation. Add a shared stepper/receipt only when the first vertical slice needs it.
- Use one primary action per step. Loading reserves space; empty states give the next useful route; errors include retry when a query can be retried. Confirmation names the action and effect.
- The admin workflow diagram is explanatory. It must follow actual transition rules; do not expose disabled actions merely to make the diagram look complete.

## Implementation slices

1. **P0 user creation**: progressive preparation within the current form, current API, focused component tests; verify type switching and validation preserve inputs.
2. **P0 upload and receipt**: retain media upload and submit/resubmit, add a reliable success receipt and contextual supplement request; verify duplicate submit prevention and version history.
3. **P0 reviewer**: accessible criterion disclosure and completion path; verify autosave, evidence requirements, submit confirmation and read-only state.
4. **P0 admin**: workflow-first portal and permission-gated review queue navigation; verify assignment, submitted report and final decision links.
5. **P1 dashboards and IA**: remove misleading counts, make role navigation coherent, improve list status actions and recovery states.
6. **P2 supporting screens**: user management, analytics, HR, finance, publication and blockchain copy/visual polish after critical journeys work.

## Verification and boundaries

- Commands from `frontend/`: `npm.cmd run lint`, `npm.cmd run typecheck`, `npm.cmd test -- --run`, `npm.cmd run build`; run focused Playwright journeys in `frontend/e2e` for each role after each slice.
- Check 360, 768 and 1440 px, keyboard-only navigation, visible focus, screen reader names, no horizontal overflow, and light/dark state. Test loading, empty, error, validation, success, and permission denial.
- No new dependency, database migration, role change, or blockchain transaction is part of this plan. No production submission or approval is used for verification without a dedicated test environment.
- Backend limitations: dossier list is paginated, so the dashboard cannot claim global status totals from its first page; reviewer summary lacks applicant and submitted date; a precise supplement instruction depends on a reason being available in existing history. Record these honestly until a backward-compatible API enhancement is explicitly scoped.

## Acceptance checks

- New users can find `Nộp hồ sơ mới`, complete the guided path and distinguish draft creation from final submission.
- A dossier needing changes states what to do, or says clearly when the available API does not provide the requested detail.
- A reviewer can identify the next unfinished criterion and submit without hunting across the page.
- An admin can reach intake, assignment and decisions directly from the task hub and navigation.
- Existing role gates, API payloads, dossier transitions, file access and blockchain behavior remain intact.

## Delivery status for this pass

- Implemented: role navigation for review intake; honest scope for user dashboard counters; staged type/core/type-specific/review creation with a full input summary; document-rule selection and upload after draft creation; submission receipt and supplement reason from dossier history; editing resumes when a submitted dossier later needs a supplement; autosave blocks step changes while data is unsaved and preserves edits made during an in-flight request; collapsed 5T criterion groups; ordered admin workflow entry; paginated admin intake with retry and stage-aware action; real admin stage counts linked to filtered queues; grouped dossier status filtering with all 16 statuses; reviewer queue priority for overdue work within the current page.
- Verified: 633 frontend tests, 33 focused backend Cloudinary/blockchain tests, full ESLint, TypeScript, production build and `git diff --check` passed. After the final copy change, focused form tests, lint and production build passed. Chrome opened four role previews at 390 px: all had matching document widths with no horizontal overflow or console errors. A screenshot request stalled and was stopped; visual inspection from that request is not claimed. Authenticated browser E2E was attempted but the local Playwright/dev-server harness stalled, so end-to-end behavior is not claimed as verified.
- Remaining: authenticated role journeys on staging or a local backend with test accounts; mobile device validation of upload, install and animations; audit secondary HR/finance/content/settings screens beyond the critical dossier path. Queue priority is limited to the current server page. The existing PATCH dossier contract cannot change type-specific `formData` after draft creation; the confirmation step now states this limitation. Cloudinary delivery and blockchain signing still require staging credentials and live integration validation. No backend contract was changed for the UX workflow.

## Public UI follow-up — 2026-10-09

- Audited the live public home, library, process, login and registration routes. Authenticated routes redirected to login without a session; no production data was changed.
- Kept the existing pending editorial typography, mobile menu, reviewer anchors and admin queue work. Added a two-row public header at 1280–1664 px so all six destinations remain visible without clipping. Fixed sticky-header offsets for public in-page anchors and removed the duplicate accessible close control from the menu backdrop.
- Browser checks: loaded local public routes at 320, 360, 375, 390, 430, 768 and 1280 px showed no horizontal overflow or page errors. Live home at 320, 390, 430, 768 and 1280 px also showed no horizontal overflow. Local menu navigation and document anchors were exercised directly.
- Verification: full frontend tests, lint, typecheck, production build and `git diff --check` passed; focused tests also passed after the final contact correction. A focused admin Playwright run against the repository's mock server stalled during startup and was stopped, so authenticated E2E is not claimed. Authenticated staging journeys still require role-specific test accounts. The pending footer contact change was reverted to the production/proposal contact details.

## Protected mobile follow-up — 2026-10-09

- Applicant creation now filters the actual dossier types by Vietnamese text with or without accents. The list uses page scrolling on mobile, so all choices and the next action remain reachable. Type selection and progression to the information step were exercised against the local mock API.
- Reviewer queue filters are collapsed until requested, bringing the current assignment action into the first 390 px viewport. The URL-driven filter and its existing query behavior remain intact.
- Admin home presents workflow steps and live stage counts as compact mobile rows. Diagnostic charts and job operations remain on the existing `/admin/dashboard` route; the home emphasizes links to work queues. No API or permission logic changed.
- Chrome with the repository mock API loaded these three protected routes at 320, 360, 375, 390, 430, 768 and 1280 px with no horizontal overflow. This is a local mock-backed browser check, not a production or staging role test.
- Verification for this follow-up: the full 647-test frontend suite passed; the dossier form tests passed again after the final selection hint. ESLint, TypeScript typecheck, production build and `git diff --check` passed after the final code edit. The existing Next image warnings in the test environment did not fail the suite.

## Homepage visual pass — 2026-10-09

- Kept the established section order: introduction, program mission, institution documents and gallery, journey, fields, published nominations, account action. The published nominations section remains near the end as requested.
- Unified homepage display headings on Newsreader with a responsive size scale and room for Vietnamese diacritics. Tightened section spacing without shortening or moving brand and institutional content.
- Shortened the mobile hero by omitting its duplicate large emblem below the header; the official brand mark remains in the sticky header. At 769–1023 px, a smaller emblem balances the intro while the primary actions stay visible beside it.
- Restricted entrance motion to the hero and reduced hover travel on journey links. Pressed buttons respond immediately; reduced-motion preference disables decorative motion.
- Tightened the three existing field descriptions on mobile with consistent separators and spacing; their content and place in the page did not change.
- Verified the revised homepage in Chrome at 320, 360, 390, 430, 768, 769, 820, 900, 1023, 1024, 1280 and 1440 px: no horizontal overflow; section order and main actions remain intact. At 820 px, both CTAs stay within the first viewport. The establishment-document anchor resolves, the search form still submits to `/works`, and reduced-motion disables hero animation.
- Focused homepage/media tests (8), ESLint, TypeScript typecheck, production build and `git diff --check` passed after this visual pass. No production content or data was changed.

## Mobile hero and header refinement — 2026-10-10

- Changed the public header wordmark to the existing Newsreader display serif, with a title-case name and a compact institutional line. The official logo asset remains in place.
- Removed the oversized hero seal above the mobile headline. A small seal now accompanies the establishment note after the main actions; desktop keeps its right-side seal. Homepage sections retain their existing order.
- Reduced the mobile primary action width and hero height. Kept the establishment-document link and search route unchanged.
- Verified the production build in Chrome at 320, 360, 375, 390, 430 and 768 px: the wordmark uses Newsreader, the primary action and establishment note are visible, and there is no horizontal overflow. Focused homepage/brand tests, targeted ESLint, TypeScript production compilation and `git diff --check` passed. Physical-device testing and deployment remain outstanding.

## Opening section reflow — 2026-10-10

- Reworked the phone and tablet hero as a single editorial reading path on a warm paper surface: introduction, actions, then establishment note. The header carries the only visible seal on these widths; the desktop illustration remains in place.
- Kept the primary discovery action full width on phones and paired it with the document link on tablet. The mobile header is shorter while its official logo and serif name stay legible. The search and published nominations stay in their existing later positions.
- Set the desktop hero illustration to native lazy loading, as it is hidden on mobile. Chrome checks against the new production build at 320, 360, 375, 390, 430, 768 and 1280 px showed no horizontal overflow. Focused homepage and brand tests passed (9/9); targeted ESLint and the production build passed. Physical-device testing and deployment remain outstanding.

## Mobile hero theme correction — 2026-10-10

- Fixed the dark-mode contrast regression caused by older `!important` text colors combined with the new light hero background. The mobile hero now has separate light and dark surface, text, action and divider colors.
- Checked both themes against the production build in Chrome at 390 px, including switching to dark mode through the mobile menu. Titles, supporting copy, actions and establishment text are readable in each mode, with no horizontal overflow. The production build, 9 focused homepage/theme tests and `git diff --check` passed. Physical-device testing and deployment remain outstanding.

## Mobile identity and account entry — 2026-10-10

- Added a compact official seal beside the hero's organization label on phone and tablet, with a circular crop that works on both light and dark surfaces. The larger desktop seal remains in its existing position.
- Replaced the hero's discovery CTA with direct `/register` and `/login` actions. The establishment-document anchor remains below them. The public works route remains available through navigation and the later discovery sections.
- Shortened the hero's supporting sentence and hid the repeated establishment paragraph on mobile; the full Decision 55 facts and document remain in the institution section below. Homepage section order is unchanged.
- Focused homepage tests passed (5/5). The production build and Chrome checks at 320, 360, 375, 390, 430, 768 and 1280 px passed with no horizontal overflow. Both mobile themes and the menu theme switch were checked. Physical-device validation and deployment remain outstanding.

## Mobile seal placement follow-up — 2026-10-10

- Moved the extra mobile seal out of the hero to the program introduction, immediately after its lead paragraph and before “Lời mời đồng hành”. The official header logo and desktop hero illustration remain in place.
- Centered the circular seal at 112 px on phone and tablet; restored the small hero kicker dot. The homepage section order is unchanged.
- The focused homepage tests, targeted ESLint and production build passed. Chrome checks at 320, 360, 390, 430, 768 and 1280 px found no horizontal overflow or page errors. Physical-device validation and deployment remain outstanding.

## Desktop account action deduplication — 2026-10-10

- At 1280 px and wider, the header already exposes `/register` and `/login`, so the duplicated hero pair is hidden. Below 1280 px the header pair is hidden and the hero pair remains visible.
- Chrome checks at 390, 768, 1216, 1279, 1280, 1440 and 1920 px confirmed one visible account pair per viewport, the establishment-document link remained visible, and no horizontal overflow occurred. The production build passed.

## Full desktop introduction restored — 2026-10-10

- Restored the complete public introduction on screens from 1280 px, including the original description, nomination discovery action and hero search. The establishment facts now sit between the story and actions; the right-side official seal is larger on wide screens.
- Kept the short account-oriented copy and account actions below 1280 px. Search remains in the later discovery section on mobile, not in its hero. Desktop account actions stay in the header, avoiding duplicate sign-in and registration buttons.
- Focused homepage tests (5/5), targeted ESLint and the production build passed. Chrome verified dark mode at 390, 768, 1024, 1279, 1280, 1440 and 1920 px plus light mode at 1920 px, with no page errors or horizontal overflow. Physical-device testing and deployment remain outstanding.

## Dossier workspace follow-up — 2026-11-26

- The live guest homepage exposes the founding decision directly from the hero and places the photo library immediately after the founding-document section.
- A saved dossier list URL can point beyond the final page after records change status. The list now uses the server total to link to the final available page and preserves the status filter. Pagination exposes only destinations users can reach, with link labels that identify the destination.
- The workspace identifies dossiers awaiting blockchain confirmation separately from confirmed dossiers awaiting issuance. The labels follow the existing certificate service, which waits for confirmation before finalizing issuance.
- Dossier titles wrap on narrow screens. Rows show the submission date when the API provides it and retain the latest update date and version.
- The frontend changes cover the dossier route, list component, regression tests, and dashboard styles. The existing list endpoint, status values, role gates, fee rules, database, media upload, and issuance flow continue to govern behavior.
- Axe reported contrast ratios of 4.11:1 to 4.30:1 for secondary text on the applicant and admin dashboards at 390 px in light mode. Dashboard text now uses the existing theme-muted color. The same assertions passed afterward for all four role shells at 390, 768, and 1440 px in both themes.
- A future guidance assistant can start with the existing public guide articles and dossier type requirements. An account-aware version would need the same ownership checks as the dossier API and should link to the authoritative case status or review decision. Drafting suggestions should require user review, and the assistant can remain read-only throughout. Provider selection, data exposure, and evaluation are pending.
- Verification passed for 10 repository checks, 1,188 frontend tests, 32 focused backend tests, typechecking, lint, and the frontend production build.
- The local mock Playwright run passed 13 desktop Chrome cases and 10 mobile Chrome cases, with five project-specific skips. It covered public browsing, applicant submission and upload, reviewer guidance, admin shell accessibility, certificate history, and historical data management. A separate pagination fixture passed on desktop Chrome, Pixel 7 Chrome, and iPhone 13 WebKit.
- Docker Engine was unavailable. The full Python suite stopped during collection because the sandbox could not import the pinned `openpyxl` installation. Real payment, blockchain, and issuance in a single multi-role lifecycle, physical devices, and before-and-after performance measurements remain unverified.

### Dossier detail follow-up

- Submitted dossiers now explain who handles blockchain confirmation and when the dossier moves to issuance. The header links to the certificate library for issued and published dossiers, using the existing account-scoped route.
- Editable dossiers with a prior submission date, including those returned for supplements, display that date in the header using the value supplied by the API.
- The focused suite passed all 41 tests. Typechecking and the frontend build passed. Playwright with the local mock API passed nine Chrome desktop and mobile cases, with one desktop skip for the mobile-only case.
- A separate Chrome check confirmed the pending explanation and followed the issued dossier's link to the certificate library on desktop and Pixel 7 emulation.

### Dossier timeline follow-up

- The detail timeline now separates blockchain recording, certificate issuance, and publication. It uses the relevant history event for each completion date.
- When an issued or published dossier has no blockchain confirmation in the available history, the timeline shows that confirmation data is unavailable. An issuance or publication status alone does not supply a blockchain confirmation.
- The timeline continues to use the original fee policy and history to position the fee stage. The change affects frontend presentation only.
- Verified with 47 focused tests, ESLint, and a production build. The local mock Playwright run passed seven cases across Chrome desktop and mobile with one project-specific skip. A separate browser check confirmed the two timestamps, active issuance step, and viewport fit in desktop Chrome and Pixel 7 emulation.

### Document upload follow-up

- The upload queue used to remember each completed file for the life of the page. That blocked users from selecting an attachment again after deleting it.
- Local duplicate protection now covers the gap between upload completion and the saved attachment appearing in the dossier. The saved attachment list drives the check once it reflects the upload, so removal makes the file eligible again.
- The focused regression verifies duplicate protection before and after the saved list updates and allows the same file to be selected after removal.
- All 41 focused tests passed. The build and focused ESLint passed. The application upload and submission flow passed with the mock API in desktop and mobile Chrome.

### Preparation recovery follow-up

- The backup writer now checks the reader's size limit before replacing a recoverable copy. An oversized edit stays available in memory and activates the existing warning to wait for account sync before closing the page.
- The Playwright recovery scenario covers offline edits, reload and resync, restoration in a separate browser context, and conflict resolution between tabs in the same context. Screenshots go to Playwright output so local runs preserve the repository's evidence images.
- All 20 focused tests passed. The production build and focused ESLint passed. Playwright passed the recovery scenario on Chrome desktop and Pixel 7 emulation with the local mock API.

### Supplement notification follow-up

- Existing supplement notifications with a dossier detail link now open and focus the request section, preserving the original dossier URL and any existing query parameters. After the dossier returns to a read-only status, the same link opens request history.
- The notification continues to use the existing backend event and dossier access controls. The browser fixture covers reviewer request, applicant navigation and response, reviewer resolution, and reopening history.
- All 38 focused tests passed. The production build and focused ESLint passed. The supplement journey passed on Chrome desktop and Pixel 7 emulation with the local mock API.

### Supplement resubmission receipt — 2026-11-27

- The workspace distinguishes the receipt for a resubmitted supplement from the initial submission receipt. It displays the version from the existing resubmission response.
- The browser scenario starts with a dossier awaiting supplements, verifies the submit control is disabled without evidence, uploads the requested file, resubmits, and checks that the evidence remains visible after reload.
- All 23 dossier workspace tests passed. The production build and focused ESLint passed. Both the initial and supplement submission scenarios passed on Chrome desktop and Pixel 7 emulation with the local mock API.

### Payment and voucher display follow-up — 2026-11-27

- Payment details now label the amount by order status. Confirmed and closed orders no longer show a due-payment prompt or expiration countdown. A confirmed zero-amount order explains that a transfer is unnecessary, and refunded orders show a separate message.
- When the server quote confirms a voucher selection on an order, checkout shows the original fee, discount, and current payable amount, including zero. The payment order and quote APIs continue to supply all amounts and statuses.
- Passed 18 focused tests, the production build, and focused ESLint. The mock wallet charge and receipt journey passed on Chrome desktop and Pixel 7 emulation. Separate browser fixtures verified the applied voucher breakdown and zero-amount confirmation in both profiles.

### Submission fee confirmation on dossier detail — 2026-11-27

- Read-only dossier details now display the confirmed submission fee outcome and timestamp from the dossier response. Ordinary waivers and the scoped test exemption have distinct labels. The notice also handles waived dossiers whose fee-required flag is false.
- The read-only notice uses existing dossier fields. Pending payment actions and fee rules keep their existing behavior.
- Passed 30 focused tests, the production build, and targeted ESLint. Both the mock paid order and the scoped exemption passed on Chrome desktop and Pixel 7 emulation. The exemption scenario verified zero payment requests.

### Certificate library pagination — 2026-11-27

- The owner library now uses the total from the existing list API to expose previous and next pages. A bookmark beyond the current range points back to the last valid page, and list errors expose a retry action.
- Cards show the associated dossier code for matching records across pages. The existing list API has page and size parameters. Direct lookup by dossier identifier remains pending.
- Three focused tests, build, and targeted ESLint passed. Four mock Playwright cases passed on Chrome desktop and Pixel 7 emulation. Coverage includes navigating to a certificate on page 2, downloading its PDF, displaying the QR image, and opening the adjacent verification link. The QR payload and the adjacent link use different identifiers and still need a version-by-version comparison.

### Certificate QR verification link — 2026-11-27

- The QR image endpoint and the certificate detail response both obtain the current certificate version's QR payload from the certificate service. The adjacent verification link now uses that payload's identifier on the app origin. Earlier data without a compatible QR URL falls back to lookup by certificate number.
- The link accepts only a single identifier in the verification route and gives the app a relative path. Certificate access, QR rendering, token resolution, and PDF delivery use their existing endpoints.
- Passed 14 focused frontend tests, six backend certificate tests, production build, and targeted lint. Four mock Playwright cases passed on Chrome desktop and Pixel 7 emulation. The browser case checked the token URL, certificate number, and version in the verification result.

### Public certificate sharing follow-up

- The public card gives a revoked or expired result priority over the older-version label. A revoked certificate offers a status-sharing action, with the status in the native share title.
- An older valid version explicitly states that the shared link opens the current lookup by certificate number. The native share description for this action refers to current lookup.
- Twelve focused tests, build, and targeted lint passed. A browser fixture verified the version and revocation labels and the share data on desktop Chrome and Pixel 7 emulation.

### Public work preview and guest comparison

- The editor preview now distinguishes the saved public, link-only, and unavailable states. It flags unsaved changes and links to the saved guest page when the work is published with guest-visible access.
- The preview still uses the existing projection. Publication actions and guest access controls continue to be handled by the existing API. The browser scenario compares the preview and the anonymous page using a separate context.
- Passed 30 editor tests, one backend public detail test, build, and targeted lint. Eight mock CMS cases passed across Chrome desktop and Pixel 7. The guest fixture returned 404 before publication and displayed the saved title, short description, and body after publication.

### Previously shared publication links

- The editor confirms that hiding, suspending, or archiving a work closes the public page to visitors who already have its link.
- The public unavailable page keeps its generic message and offers a separate certificate-number lookup. It does not expose the moderation reason or any former publication content.
- The backend regression checks the canonical and former links after each restriction, starting from an already cached public work. The browser scenario uses separate editor and guest contexts.
- Passed 30 editor tests, one backend regression, a production build, lint, and 12 mock Playwright cases on Chrome desktop and Pixel 7 emulation. Each restriction case checked the guest API response, the unavailable page, the absence of former content, and the separate certificate lookup link.

### Notification actions and page recovery

- An older fee request without a usable action path can open its payment order using the supplied order identifier. Confirmation notifications retain their dossier progress destination.
- The notification center offers a return to the last available page if the current page becomes empty after the unread total changes. The selected filter is preserved.
- Passed 23 notification tests, production build, and targeted lint. Desktop Chrome and Pixel 7 emulation verified the three notification destinations, recovery from an empty unread page, and navigation to the mock payment order.

### Contextual guidance from failure states

- Dossier, payment, and notification load errors now link to the existing dossier tracking guide. The detail page also offers an in-place retry. Closed payment orders link to the guide alongside their status.
- The starter guide now explains how to check the current payment order before trying another payment and which reference numbers to provide when contacting support.
- Passed 47 focused tests, production build, and targeted lint. Desktop Chrome and Pixel 7 emulation followed all three error links to the guide using mocked API outages.

### Wallet top-up history

- Recent top-ups show separate pending, confirming, successful, and expired states, with a visible order reference. Paid rows show the recorded confirmation time. Active and expired rows show the order expiry from the API.
- QR and reconciliation controls remain limited to the existing pending and processing states. Wallet balances and transaction operations use their existing APIs and rules.
- Passed eight wallet tests, production build, and targeted lint. Desktop Chrome and Pixel 7 emulation verified the four states, the server timestamps, and viewport fit using a read-only wallet fixture.

### Current membership and benefit shortcuts

- The card distinguishes free membership from a paid membership with a reported expiration date. A paid record without an expiration value displays that the date is unavailable.
- The current tier's chat, library, and benefit-request shortcuts sit beside the card. Existing tier checks still control the library and benefit-request shortcuts. Purchase, renewal, and benefit authorization continue to use their existing workflows.
- Passed 29 membership tests, production build, and targeted lint. Desktop Chrome and Pixel 7 emulation verified free and paid labels, the paid expiration timestamp, and the benefit-link destinations with mock membership data.

### Advertising campaign status and rescheduling

- Campaign cards explain the next step during review, payment, scheduled delivery, rescheduling, and active delivery. The date label distinguishes a requested date, a booked date, a previous booking, and the actual start.
- Paid campaigns awaiting a replacement schedule can now open the existing reschedule panel. Its earlier paid booking no longer hides the action. Pricing, payment, and reschedule validation remain under the existing APIs.
- Passed 13 advertising tests, production build, and targeted lint. Desktop Chrome and Pixel 7 emulation verified the status guidance and opened the paid reschedule panel with mock campaign data.

### Affiliate commission history

- The dashboard shows held commission alongside pending and withdrawable amounts. The history can be filtered by the statuses returned in the latest 50 records. The history explains pending, held, and reversed rows, and exposes the recorded date.
- Amounts and statuses still come from the existing affiliate API. The view does not calculate or change commission balances, availability, or settlement.
- Passed four affiliate tests, production build, and targeted lint. Desktop Chrome and Pixel 7 emulation verified the held balance, filtering by reversed status, date display, and viewport fit using mock data.

### Core workflow regression

- The production frontend build, repository structure checks, lint, and backend type checking passed. The backend suite passed 1,462 tests with three skips.
- The frontend suite passed all 1,234 tests with four Vitest workers. That run also passed the two community-event tests that failed during the first concurrent run.
- Playwright passed 18 desktop and 14 mobile Chrome tests against the mock API. Four role-shell tests ran only on desktop and exercised mobile, tablet, and desktop viewport widths there. The suite covered dossier preparation and supplements, payments, certificate versions, and publishing.
- The integrated run with the real backend and blockchain remains pending because the local Docker Engine was unavailable.

### HR dashboard state copy — 2026-11-29

- Loading and error states now describe the aggregate HR summary rather than a request list.
- The focused summary suite passed all four tests; targeted ESLint and `tsc --noEmit --incremental false` passed.

### CMS collection states — 2026-11-29

- Post, page, banner, and category lists distinguish query errors from valid empty results. Failed loads offer an in-place retry.
- Two focused component tests cover error recovery and empty results for posts and categories. ESLint, Prettier, and frontend typechecking passed.

### Digital identity and portfolio inventory

- The existing `/u/[username]` route uses `CommunityMemberProfile` and the community member API. It already shows the avatar, display name, username, bio, membership tier, eligible professional fields and links, and published community posts. The page already shares its canonical profile URL.
- The member response has no cover, portfolio entries, ordering, or per-item visibility. The profile can reuse the existing username and member data. A portfolio needs separate decisions for item selection, order, and the owner preview.
- For a public portfolio, resolve each selected work against its current publication status at read time. Verify the certificate-sharing rules before exposing certificates. Test guest visibility, withdrawal, revocation, and owner preview before enabling any new public fields. Keep membership tier and identity verification visually distinct.
- Start with owner-selected published works and reuse the public repository's published-work filter. Public certificate verification has an independent eligibility rule and can include an issued dossier before publication. Portfolio inclusion needs an explicit owner choice and a current sharing check. Use the existing member profile API test as the starting point for guest-response assertions.

### Featured works design

- Add a “Tác phẩm nổi bật” editor to the existing member profile. The owner selects up to six of their published works, moves entries up or down, removes entries, and previews the draft using the same card layout as the public profile. Keep the draft when saving fails. Hide the public section when there are no eligible entries.
- Store the ordered work IDs against the existing community profile. Keep the default empty for existing accounts. A full replacement with an empty list clears the section. The proposed persistence is one new field on `community_profiles`, subject to migration approval. Public card details are read from their source records so changes to titles and slugs appear without resaving the portfolio.
- Keep the current profile API contract stable. Use an additive public read endpoint scoped by username and owner endpoints for reading the saved selection and eligible works and replacing the selection. Apply the existing profile-write authentication and CSRF protections. Reject duplicates, oversized lists, and ineligible entries without saving a partial update or disclosing why a specific work belongs to another account.
- Resolve the saved IDs in order against current ownership and public catalog eligibility on each public read. A withdrawn or deleted work disappears from both the public profile and its preview. An owner can review and remove unavailable entries in the editor. Keep private or unlisted works, dossier evidence, certificate details, and personal contact data out of the response.
- After migration approval, implement the persistence and API together with focused backend coverage for empty profiles, ordering, replacement, ownership, guest visibility, and withdrawal. Then add the profile editor and verify keyboard reorder, failed saves, and preview on desktop and mobile Chrome. Cover images and featured certificates follow the featured-works slice.

### Public profile editing and professional links

- The existing editor explains that the introduction and professional information appear on the public profile after saving. The introduction links to that description for assistive technology.
- The public profile displays valid HTTPS professional links even when older data contains malformed links, HTTP links, or URLs with embedded credentials. The display filter follows the existing write validator and leaves saved data intact.
- Passed seven focused profile tests and frontend type checking.
- The production build and three browser cases per Chrome profile passed on desktop and mobile with mocked API data. The added owner case checks public visibility guidance, valid link rendering with malformed legacy data, and viewport fit.
- The backend guest-profile test confirms that the public biography appears after an edit and that the response leaves out the account email and phone fixture.

### Community profile navigation and role indicator

- The guest follow action now uses the same canonical profile path as sharing for its sign-in return link. The legacy route remains available for members without a public username.
- The community administrator badge shows a shield beside the role label, avoiding the checkmark commonly associated with identity verification.
- Passed 13 focused tests, frontend type checking, lint, and the production build. Chrome passed three cases each on desktop and mobile with mocked API data, including the sign-in return link after a username redirect.

### Featured works migration and API

- Alembic revision `0179_community_portfolio` adds `community_profiles.featured_work_ids` with an empty JSON array as the default for existing and new profiles. Downgrade removes the saved selections along with this field.
- Authenticated owners can read and replace their ordered selection and paginate through eligible works. The public profile endpoint exposes IDs, slugs, and titles only and reevaluates catalog eligibility on every request. A work that becomes unavailable is omitted publicly and its ID stays visible to its owner for removal.
- Verified upgrade and downgrade against SQLite fixtures and generated both PostgreSQL SQL scripts offline. Applying the migration to a live PostgreSQL instance remains pending.
- The existing profile shows the public selection in the saved order and links each title to its published work. Profiles with an empty selection omit the section.
- Passed 44 focused backend tests, 40 focused frontend tests, backend type checking, targeted lint, and the production frontend build. The next slice is the owner editor for selection, ordering, preview, and save.
- Chrome passed three cases each on desktop and mobile with mocked API data, including the featured work link on the profile.

### Featured works owner editor

- The profile owner can select up to six eligible published works from a paginated list, reorder them with keyboard-accessible buttons, remove entries, and preview the same links shown publicly. Unavailable saved entries can be removed without exposing their details.
- A failed save keeps the selection and order for retry. Cancel discards the draft and returns focus to the edit button. A successful save reloads the public selection.
- Passed 42 profile and API client tests, targeted lint, and the production build.
- Chrome passed three cases each on desktop and mobile with mocked API data. The owner scenario verifies selection, keyboard reorder, preview, save, refresh of the public selection, and viewport fit.

### Account navigation to the public profile

- The username settings panel links to the profile for the saved username. Editing a draft leaves the destination on the saved profile until the update succeeds. The account link, community profile card, and share action use the same path helper, including the legacy route for generated handles.
- Passed 17 focused frontend tests, the production build, and five Chrome cases each on desktop and mobile with mocked API data.

### Profile cover and featured certificate boundaries

- Migration `0181_community_profile_cover` adds a private `COMMUNITY_COVER` media purpose and a unique, nullable profile media reference. The owner editor uploads, previews, replaces, and removes a JPEG, PNG, or WebP cover (5 MB maximum). Attachment requires the owner's active, inspected asset. The public delivery route checks that the asset is still the current profile cover and returns 404 after replacement or removal.
- Public verification can accept a certificate before its associated work is published. For the first featured-certificate release, use an owner-selected certificate only when the corresponding work belongs to the owner, remains eligible for the public catalog, and currently exposes the certificate through `show_certificate`. Link to the public work details using public summary fields. Keep verification tokens, private PDF links, and dossier evidence out of the portfolio response.
- Backend regression checks cover ownership, inspection status, upload limits, guest delivery, and cache invalidation after replacement, removal, or quarantine. Current ETags revalidate with `304`; stale ETags return `404`. The profile component test checks rendering and removal. Featured-certificate API regression covers revoked certificates, hidden/private/unlisted work, and turning off certificate display. The isolated desktop E2E retry reached the test but the API proxy reset before a result. A manual probe confirmed the mock API works alone; Next fails to create a fresh dev output folder or acquire its lock. Browser verification remains pending. The public-work QR token and certificate verification token have separate rules.
- Migration `0181` passes a targeted SQLite upgrade/downgrade fixture and PostgreSQL offline SQL generation in both directions. The test checks empty portfolio defaults, the unique media reference, `ON DELETE SET NULL`, constraint restoration, and preservation of media as `AVATAR` on downgrade. It has not been applied to a live database.
- The existing QR sharing and public dossier verification suites passed all 10 cases. Cover implementation details are in the [community profile cover handoff](handoffs/community-profile-cover.md). Rerun desktop/mobile coverage in an environment where Next can create and acquire its dev output lock.

### Portfolio filter for publicly displayed certificates

- The owner editor can filter eligible works to those currently displaying a certificate. Changing the filter resets pagination and keeps the draft selection. The filter returns the same work fields as the regular list.
- The API excludes works without a displayed certificate, revoked certificates, and works that leave the public catalog. Tests cover these cases and check that the response omits verification token data.
- The filter helps owners find works whose public details already show a certificate. A separate featured-certificate section still needs explicit owner selection and storage for that selection.
- Passed two focused backend portfolio tests, 42 focused frontend tests, backend type checking, lint, the production build, and three Chrome cases each on desktop and mobile with mocked API data.

### Featured certificate storage and public profile

- Alembic revision `0180_featured_certificates` adds a separate ordered certificate selection. Existing profiles start empty. Upgrade and downgrade passed against SQLite fixtures, and PostgreSQL SQL was generated offline. The migration has yet to run on a live PostgreSQL instance.
- Authenticated owners can read, replace, and clear up to six explicitly selected certificates using the new API. Eligible candidates are paginated. The public response resolves each certificate against its current linked work, its dossier, the owner's work eligibility, and the existing display and revocation checks. It includes only the selected certificate ID and the title and slug of the public work.
- The public profile shows “Bằng xác lập nổi bật” when the API returns eligible entries. Each entry links to the existing public work details. The next slice is the owner editor for certificate selection, ordering, preview, and save.
- Passed eight migration and database tests, two focused portfolio API tests, 43 focused frontend tests, and six desktop/mobile Chrome cases with mocked API data. Backend type checking, lint, and the frontend production build passed.

### Featured certificate owner editor

- The shared portfolio editor lets the owner select, reorder, remove, and preview up to six eligible certificates. Certificate candidates and saves use the dedicated certificate API. Opening one editor keeps the other closed until the active editor is closed or canceled.
- A failed save preserves the certificate draft. A successful save refreshes the public certificate list. The featured-works selection stays independent.
- Passed 44 focused frontend tests, targeted lint, frontend type checking, and the production build.
- Three Chrome cases each passed on desktop and mobile with mocked API data, including independent saves for works and certificates and hiding the certificate section when the public API returns an empty list.

### Advertising campaign analytics

- The campaign report uses the campaign opened from the list for its title, status, placement, and delivery dates. It distinguishes booked dates from observed delivery dates and gives an approximate time remaining for an active campaign as of the latest metrics fetch.
- The report uses API counts for deliveries, valid impressions, and valid clicks. CTR is unavailable until there are valid impressions. The metrics endpoint has no verified dossier-visit count. A failed refresh retains the last available figures with an explicit notice and a retry action.
- Opening the report focuses its heading. Closing returns focus to the campaign that opened it. Passed 15 focused advertising tests, lint, the production build, and one Chrome case each on desktop and mobile with mocked API data.

### Community quick profile links

- The profile preview opened from Community and chat now shows up to two public featured works and two featured certificates. Each links to its current public work page. The preview reads the existing guest endpoints, so entries hidden by publication, display, or revocation rules stay out of the preview.
- The APIs load only after the profile preview opens. The full profile link remains available for the complete portfolio.

### AI assistant feasibility review

- The project has no AI assistant interface, provider SDK, or assistant API. Existing public guide articles are available through the CMS guide API, with feedback collection already present. This supports a possible read-only guide-answering experiment without reading dossier records.
- The current usefulness evidence is insufficient to justify an assistant. First classify guide feedback and support questions, then compare unresolved questions with the guide content. A future pilot could return short answers and direct links to published guides, with a clear fallback to the existing guide center.
- An account-aware assistant would require server-side ownership checks and a strict allowlist of fields. Draft dossiers, uploaded evidence, contact and identity details, payment data, and other applicants' records must stay out of external model requests. AI must not make review decisions or trigger changes, payments, certificate issuance, or blockchain operations.
- Cost cannot be estimated until a provider, request volume, response limits, and retention terms are selected. Review data handling and service costs before any provider integration. This is a feasibility assessment only and adds no AI feature.

### Account settings recovery — 2026-11-30

- Organization settings now provide an in-place retry when loading the
  organization list fails. The focused regression covers recovery after the
  retry succeeds.
- Verified three account-settings component tests, targeted ESLint, Prettier,
  and TypeScript. Authenticated browser validation remains part of the
  staging/local-backend journey.

### Secondary finance UX — 2026-11-30

- Audited the member wallet and withdrawal recovery states. Initial wallet
  loading errors, bank-account/settings errors, and withdrawal-history errors
  already provide retry actions; no balance or withdrawal behavior changed.
- Admin withdrawal list, detail, and settings errors already offer retries.
  Payment-history detail and approved-dossier lookup now offer in-place retry
  after read failures; payment decisions and payout behavior are unchanged.
- Verified three payment-history and nine payment-request component tests,
  targeted ESLint, Prettier, TypeScript, and `git diff --check`. Browser
  verification could not run because `localhost:3000` refused the connection;
  authenticated E2E remains pending.

### Secondary admin recovery, nested landmarks, and pending E2E — 2026-11-30

- Audited the remaining secondary admin, certificate, guide, search-analytics,
  staff, affiliate, and community/event workspaces inside the dashboard shell.
  Removed nested `<main>` landmarks across nine dashboard components and three
  admin route pages so each route exposes a single top-level `<main>` from
  `DashboardShell`.
- Added in-place retry actions to query error states in
  `AuditWorkspace`, `SearchAnalyticsDashboard`, `FeeManagementWorkspace`
  (policies and waivers), `GuideArticleWorkspace` (articles and feedback),
  `StaffAccountWorkspace`, `SimilarityCaseQueue`, `CertificateVersionQueue`,
  `CertificateContentDrafts` (drafts and categories), and
  `CertificateContentCorrection` (content and categories). Added focused
  retry and no-nested-main regression cases beside the admin tests.
- Local verification after these edits passed: 10 root repository checks,
  backend `ruff check`, `next typegen && tsc --noEmit`, `eslint .`, all
  1,255 frontend tests across 262 files (`--maxWorkers=2`), `next build`, and
  `git diff --check`.
- Mock-backed Playwright E2E passed on both desktop Chrome (7 passed, 1
  mobile-only skip) and Pixel 7 mobile Chrome (8 passed) across
  `community-profile.spec.ts` (including cover rendering and removal),
  `account.spec.ts`, `payment.spec.ts`, `admin-fees.spec.ts`, and
  `payment-lifecycle.spec.ts`.
- Still pending outside local/mock verification: applying Alembic migrations
  (`0143`, `0144`, `0179`, `0180`, `0181`) to PostgreSQL staging/production,
  Docker/PostgreSQL concurrency tests (Docker Engine unavailable locally),
  backend pytest execution in the Windows sandbox (pytest hung after
  collection), real staging multi-role/MFA/PayOS/Cloudinary/blockchain E2E,
  physical Safari/Android testing, Core Web Vitals measurement, real-user
  usability sessions, and any future API-contract additions (dossier ID lookup
  in the certificate library, AI assistant).
