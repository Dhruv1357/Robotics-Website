# Project State

- **Active Phase:** Phase 2 stabilization complete; awaiting explicit user approval before Phase 3.
- **Phase 2 Status:** Units 1–5 implemented and stabilized (2026-12-30). Actual authenticated HTTP CRUD via Prisma/Neon passed 62 checks; 11 unit test files / 45 tests, typecheck, lint, Prisma validation/migration status and isolated production build passed. Real college OIDC remains pending provider details.
- **Project Root:** `/Users/macair/Projects/Robotics Website/` (`ADR-015`, preserving `ADR-008` history)
- **Handoff Folder:** `/Users/macair/Projects/Robotics Website/handoff/` (tracked in Git; synchronized copies of `PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`)
- **Git Branch:** `Dhruv`. User merged PR #2 into `main` (`2a73cec`) after the verified push of Phase 2 stabilization and UI unit 1 (remote `Dhruv` at `6d600ef`). Local `Dhruv` fast-forwarded to merged `main` before this local UI unit 2. No unit 2 push.
- **Branding Placeholder:** `Robotics Lab` (configurable via `SystemSetting: branding`)
- **Allowed Domain (Intended Default):** `pwioi.com` (configurable via `SystemSetting: auth` / `ALLOWED_EMAIL_DOMAINS`)
- **Inventory Status:** Intentionally empty: all 16 application tables on `dev` returned to zero rows after the uniquely scoped smoke-test cleanup.
- **Neon Branches:**
  - `dev` (`br-noisy-glade-bijuncis`, recreated `2026-12-29` from `production` after `br-gentle-unit-bify8t0g` expired `2026-12-24`): `0001_init` applied (`17` tables, `64` indexes, `34` FKs, `6` `CHECK` constraints, `BorrowingItem_active_asset_unique_idx`).
  - `production` (`br-fancy-wave-bifhrmjr`): **Untouched**; previous report recorded zero tables. No production DB connections or writes were made during stabilization.

## Presentation Refresh (2026-12-31 local time)
- **UI unit 1:** Original liquid-glass three-position Light/System/Dark selector inspired by the supplied day/night interaction; persisted preference, cross-tab synchronization, smooth color transitions, reduced-motion and forced-color support. Reworked the public homepage and authentication/onboarding layout with original SVG robotics schematic, premium glass surfaces, responsive design and student-friendly SSO configuration messaging.
- **UI unit 1 follow-up:** Light/Dark-only glass switch, safe migration of legacy System preferences, visually distinct warm sun and cool moon lens, 44px touch targets, polished hero/illustration framing, glass header, feature cards, shared controls and surfaces. 52 unit tests, typecheck, lint and isolated production build passed; verified actual localhost Light/Dark on desktop and 390px mobile, reload, keyboard and authentication-page navigation.
- **UI unit 2:** Premium responsive authenticated workspace: collapsible sticky desktop navigation with role/phase labels and active page indicator; focus-trapped native mobile drawer, keyboard dismissal/restoration, glass header and page breadcrumb. Member/Coordinator/Admin views preserve existing data and role-based permissions; refined real-data metrics, role-specific quick links, truthful catalog verification and empty/activity states. All 55 tests across 13 files, lint, typecheck and isolated production build passed.
- Tested live Member/Coordinator dashboard and navigation on the verified Neon dev branch, both themes, collapsed sidebar, 390px two-column layout, modal keyboard/navigation behavior and sign-out. Removed the uniquely identified disposable preview account and its session; users/equipment/storage/sessions/audit returned to zero. Admin-specific presentation and role gating covered by component tests and an offline visual preview, not a live administrator session.
- **UI unit 2 follow-up (superseded):** Dhruv rejected the miniature public dashboard showcase. Restored the exact preferred robot-arm hero and original public layout; removed the miniature preview and its tests. Actual dashboard and sidebar from UI unit 2 remain unchanged and can now be tested in the local-only full application.
- **Pre-SSO testing (ready):** Dhruv explicitly approved a separate localhost-only blank PostgreSQL in Docker, initial migration, and disposable test Administrator/Coordinator/Member accounts. Dedicated app `http://127.0.0.1:3417/login`; local database `robotics_lab_test` on loopback `55439`; no Neon/production connection. Use `npm run dev:test` to restart. The local test app is currently running as a temporary macOS user-session job, so closing a chat turn will not terminate it. The ordinary localhost:3000 development login includes an explicit shortcut to the test login; hosted/production never shows that shortcut. Initial real test identities: `admin@robotics.test`, `coordinator@robotics.test`, `member@robotics.test`. Development sign-in only; no passwords or real college accounts. Verified all three roles, role-specific protected API, session revocation, full Admin dashboard in browser, and regular website still rejects dev-login (403). All 67 unit tests, lint, typecheck and production build passed. Real college SSO and permanent Admin remain mandatory before launch.
- No new inventory functionality, authentication rules, schema/data changes, or Phase 3 work. Await the user's review before pushing to GitHub or starting Phase 3.

## Completed Modules
### Phase 1 (Complete)
- [x] Removed Firebase SDKs/config; implemented normalized Prisma schema & `0001_init` migration
- [x] Server-only Prisma Client singleton (`src/lib/db/prisma.ts`) & Docker-compatible `output: "standalone"`
- [x] Provider-independent OIDC foundation + DB-backed revocable HTTP-only `__session` cookies + isolated dev-only login
- [x] Protected CLI-only first-admin bootstrap (`scripts/bootstrap-admin.ts`)

### Phase 2 (Complete — Units 1–5)
- [x] **Unit 1 (`f1c3da4`):** `AppShell` polish, RBAC-filtered navigation, UI states, and real-DB empty-state-safe dashboards
- [x] **Unit 2 (`d2ba813`):** Member profile (`/members/profile`), directory (`/members`), admin roles/status (`/admin/users`), and system settings (`/admin/settings`)
- [x] **Unit 3 (`f79c6dd`):** Admin category CRUD (`/admin/categories`, `/api/categories*`) with audit logging
- [x] **Units 4 & 5 (`c6da041`):** Equipment catalog CRUD (`/inventory`, `/inventory/[id]`, `/api/equipment*`) and Storage Box CRUD (`/storage`, `/storage/[id]`, `/api/storage-boxes*`) with `stockVerified: false` / `UNVERIFIED` defaults, tracking-mode immutability guard, soft deactivation, and audit logs
- [x] **Architecture Decision (`ADR-014`):** Multi-provider email architecture documented (**Resend** primary, **Brevo** fallback, extensible adapters, error classification, idempotency, delivery logs, env-only keys, configurable quotas). **Not implemented in Phase 2** (deferred to Phase 6).

## Active Environment Notes
- **Neon connectivity (2026-12-30):** Historical P1001/IPv6 timeout no longer reproduced. DNS still returned IPv6 first, but IPv4 and IPv6 TCP/SSLRequest succeeded for pooled and direct hosts, Prisma SELECT 1 passed through both URLs, and migration status was up to date. Both endpoints were matched through the Neon API to live `dev` `br-noisy-glade-bijuncis`. No IP overrides or networking changes were needed; the prior timeout cause beyond network reachability was not independently established.
- **Authentication readiness:** Generated a local-only session secret and set missing `ALLOWED_EMAIL_DOMAINS=pwioi.com` and `ENABLE_DEV_AUTH=false` in ignored `.env.local`. Verified CLI bootstrap race protection (one winner, one refused), sequential re-bootstrap refusal, and production standalone dev-login rejection with the flag true and no DB credentials. Temporary Admin/Member/Coordinator data was removed. Real first-admin provisioning and provider-specific college OIDC settings remain pending. See README and ADR-016.
- **Unit 4/5 Git History:** Already combined in commit `c6da041` and pushed in `259775e` prior to the request to commit separately; pushed history was intentionally preserved (not rewritten).
