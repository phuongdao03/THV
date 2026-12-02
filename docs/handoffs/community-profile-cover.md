# Community profile cover handoff

## Status

Implemented locally. Alembic revision `0181_community_profile_cover` is not
applied to a live database.

## Data and API

- Adds `MediaPurpose.COMMUNITY_COVER` and nullable, unique
  `community_profiles.cover_media_id` with `ON DELETE SET NULL`.
- Downgrade preserves uploaded media rows by reclassifying the new purpose as
  `AVATAR` before removing the profile reference and purpose constraint value.
- `PATCH /api/v1/community/members/me` accepts `coverMediaId`; member profile
  responses return `coverUrl` when a cover is selected.
- The owner editor uses the existing signed upload and image inspection flow.
  Backend attachment validation checks owner, purpose, active/inspected status,
  image MIME type, size, hash, and private authenticated storage.
- `GET /api/v1/community/covers/{media_id}` delivers only the active asset still
  referenced by an active owner's profile. The reference is checked before and
  after retained content is read. Replaced and removed covers return 404.

## UI

Owners can upload, preview, replace, or clear a cover from the public profile
editor. The public profile renders the cover in its header and requests a
downscaled rendition.

## Verification and next checks

- Frontend typecheck, targeted ESLint, backend Ruff, Python syntax parsing, and
  `git diff --check` passed.
- Backend tests passed for cover MIME/size limits, owner and inspection checks,
  guest delivery, and invalidation after replacement, removal, or quarantine.
  They also check the private revalidation headers and that a current ETag
  returns `304` while a stale ETag returns `404`. The focused profile component
  suite passed all 14 tests.
- A desktop/mobile Playwright test (`e2e/community-profile.spec.ts`) covers
  cover rendering and removal alongside featured works and certificates. On
  2026-11-30, running Playwright outside the restricted sandbox passed all 3
  `community-profile.spec.ts` cases on both `desktop-chrome` and
  `mobile-chrome` against the local mock API.
- Featured-certificate API regression covers hidden publication, private or
  unlisted work, certificate revocation, and turning off public display. The
  focused test passes.
- Revision `0181` passes a targeted SQLite fixture upgrade from `0178` to `0181`
  and downgrade to `0180`. It checks the empty portfolio defaults, unique
  reference, `ON DELETE SET NULL`, restored purpose constraint, and preservation
  of cover media as `AVATAR` on downgrade. PostgreSQL offline upgrade and
  downgrade SQL generation pass. The entire migration history still cannot be
  generated offline because an earlier revision is data-dependent. Mypy exited
  with an internal error; no live migration was attempted.
- Next, rerun desktop/mobile E2E where Next can create and acquire its dev
  output lock, then finish the remaining integrated role-journey checks.
