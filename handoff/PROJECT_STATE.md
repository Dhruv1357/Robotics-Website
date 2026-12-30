# Project State

- **Active Phase:** Phase 2 Complete (Awaiting explicit user approval to begin Phase 3)
- **Phase 2 Status:** Complete & Verified — Units 1–5 implemented (`AppShell`/dashboards, users/roles/settings, categories CRUD, equipment catalog CRUD, storage box CRUD); `typecheck`, `lint`, `test` (9 files / 35 tests), `prisma validate`, `next build`, RBAC audit, and live Neon `dev` SQL CRUD + constraint checks passed. *(See Neon connectivity note below regarding local IPv6 timeout on port 5432.)*
- **Project Root:** `/Users/macair/Projects/Robotics Website/` (`ADR-015`, preserving `ADR-008` history)
- **Handoff Folder:** `/Users/macair/Projects/Robotics Website/handoff/` (tracked in Git; synchronized copies of `PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`)
- **Git Branch:** `main` (pushed at `259775e` prior to Phase 2 verification/doc closeout; closeout docs committed locally only, **not pushed**)
- **Branding Placeholder:** `Robotics Lab` (configurable via `SystemSetting: branding`)
- **Allowed Domain (Intended Default):** `pwioi.com` (configurable via `SystemSetting: auth` / `ALLOWED_EMAIL_DOMAINS`)
- **Inventory Status:** Intentionally empty (`0` rows across `User`, `Category`, `Equipment`, `StorageBox`, `AuditLog` on `dev`)
- **Neon Branches:**
  - `dev` (`br-noisy-glade-bijuncis`, recreated `2026-12-29` from `production` after `br-gentle-unit-bify8t0g` expired `2026-12-24`): `0001_init` applied (`17` tables, `64` indexes, `34` FKs, `6` `CHECK` constraints, `BorrowingItem_active_asset_unique_idx`).
  - `production` (`br-fancy-wave-bifhrmjr`): **Untouched (`0` tables)**.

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
- **Local IPv6 Port 5432 Timeout:** On this macOS network, DNS returns IPv6 addresses first and IPv6 TCP `5432` times out while IPv4 TCP `5432` connects and returns Postgres `SSLRequest: S`. Prisma's Rust engine hits `P1001` locally; Neon MCP HTTPS SQL executed `0001_init` and CRUD/constraint smoke tests on `dev` cleanly. Re-verify `prisma migrate status` and end-to-end HTTP CRUD via `PrismaClient` from an IPv4-preferred or non-blocked network.
- **Pending Auth Env & Admin Bootstrap:** `SESSION_SECRET`, `ALLOWED_EMAIL_DOMAINS`, `ENABLE_DEV_AUTH`, and OIDC credentials are not yet configured in `.env.local`; `npm run bootstrap:admin` has not yet been run on `dev`.
- **Unit 4/5 Git History:** Already combined in commit `c6da041` and pushed in `259775e` prior to the request to commit separately; pushed history was intentionally preserved (not rewritten).
