# Robotics Lab Management System — Development Progress

## 1. Project Overview
A modular monolithic inventory and equipment management platform for a college robotics club built with Next.js App Router, strict TypeScript, Tailwind CSS v4, Prisma ORM, Neon PostgreSQL, and provider-independent OIDC authentication. Branding uses the configurable placeholder `"Robotics Lab"`, the intended college domain is `pwioi.com` (configurable), and inventory remains intentionally empty until real stock and storage box data are entered through the system.

---

## 2. Current Development Phase
- **Current Phase:** Phase 2 Complete — Verification & Documentation Closeout (Awaiting Approval for Phase 3)
- **Next Phase:** Phase 3 — Quantity Stock Locations, Individual Assets, Verification & Transactions *(awaiting explicit user approval)*
- **Project Root:** `/Users/macair/Projects/Robotics Website/` (`ADR-015`, preserving `ADR-008` history)
- **Handoff Folder:** `/Users/macair/Projects/Robotics Website/handoff/` (tracked in Git; synchronized copies of `PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`)
- **Status:** Phase 2 Units 1–5 are implemented and verified (`typecheck`, `lint`, `test` 9/9 files / 35/35 tests, `prisma validate`, `next build`, server-side RBAC/CSRF audit). Recreated Neon `dev` branch (`br-noisy-glade-bijuncis`) from `production` (`br-fancy-wave-bifhrmjr`) after `br-gentle-unit-bify8t0g` expired (`2026-12-24`), updated `.env.local`, applied `0001_init` (including `_prisma_migrations`) to `dev` only, verified `17` tables / `64` indexes / `34` FKs / `6` `CHECK` constraints / `BorrowingItem_active_asset_unique_idx`, executed live SQL CRUD + constraint violation tests with full cleanup (`0` rows left), and confirmed `production` remains untouched (`0` tables). Documented future multi-provider email architecture (`ADR-014`: Resend primary, Brevo fallback — deferred to Phase 6, not implemented).

---

## 3. Completed Work
- **Database & Schema (`prisma/`):**
  - `prisma/schema.prisma`: 16 normalized relational models (`User`, `Session`, `Category`, `StorageBox`, `Equipment`, `StorageLocation`, `Asset`, `EquipmentRequest`, `Borrowing`, `BorrowingItem`, `ReturnSubmission`, `ReturnSubmissionItem`, `ExtensionRequest`, `InventoryTransaction`, `AuditLog`, `SystemSetting`).
  - `prisma/migrations/0001_init/migration.sql` & `migration_lock.toml`: Full SQL DDL generated offline via `prisma migrate diff`, augmented with PostgreSQL `CHECK` constraints (`Equipment` non-negative & verified conservation, `StorageLocation` non-negative, `BorrowingItem` accounting invariant) and partial unique index `BorrowingItem_active_asset_unique_idx` preventing concurrent duplicate active loans of the same serialized `Asset`.
  - `src/lib/db/prisma.ts`: Server-only Prisma Client singleton with client-import guard and `isDatabaseConfigured()`.
- **Provider-Independent Auth, Session & CLI Bootstrap:**
  - `src/lib/auth/oidc.ts`: OIDC discovery, PKCE (`S256`), signed ephemeral `__oidc_tx` state/nonce cookie (`jose`), and JWKS ID-token verification (`GET /api/auth/oidc/login`, `GET /api/auth/oidc/callback`).
  - `src/lib/auth/session.ts`: DB-backed HTTP-only `__session` cookies storing SHA-256 token hashes in `Session` with instant revocation (`POST /api/auth/logout`, `GET /api/auth/me`).
  - `src/lib/auth/dev-auth.ts` & `POST /api/auth/dev-login`: Strictly isolated dev-only login requiring `NODE_ENV !== "production"`, `VERCEL_ENV !== "production"`, and `ENABLE_DEV_AUTH === "true"`.
  - `src/services/auth.service.ts` & `scripts/bootstrap-admin.ts`: Prisma-backed `authenticateVerifiedIdentity`, `getAuthSettings`, `getBrandingSettings`, and protected one-time CLI `bootstrapFirstAdmin` (removed public `/api/admin/bootstrap` endpoint).
- **Preserved Reusable UI, RBAC & Security Utilities:**
  - `src/app/globals.css`, `src/app/layout.tsx`, `src/components/ui/*`, `src/components/layout/{AppShell,ThemeToggle,EmptyState,PhasePlaceholder}.tsx`, `src/lib/auth/{domains,rbac}.ts`, `src/lib/errors.ts`, `src/lib/http/csrf.ts`, `next.config.ts` (`output: "standalone"`).
- **Documentation & Tracking:**
  - `DECISIONS.md` (`ADR-001`..`ADR-009` preserved with superseded annotations where applicable; `ADR-010`..`ADR-013` added), `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ROADMAP.md`, `README.md`, `CHANGELOG.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `PROJECT_PROGRESS.md`, and synchronized `handoff/`.

---

## 4. Latest Development Session (2026-12-29)
1. Verified project root (`/Users/macair/Projects/Robotics Website/`), Git history (`f1c3da4`, `d2ba813`, `f79c6dd`, `c6da041`, `259775e`), `.env.local` / `.neon` Git exclusions (`git check-ignore -v`), and confirmed `Robotics-Website/` nested clone remains untracked.
2. Documented **ADR-014** (Multi-Provider Email Delivery Architecture: Resend primary, Brevo fallback, extensible adapters, configurable priority/failover/quotas, error classification, no failover on permanent recipient/content errors, idempotency, delivery logs, env-only keys; deferred to Phase 6 — **not implemented**) and **ADR-015** (updated project root path, preserving `ADR-008`). Updated `ARCHITECTURE.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `ROADMAP.md`, and `PROJECT_PROGRESS.md`.
3. Found previous Neon `dev` branch (`br-gentle-unit-bify8t0g`) expired on `2026-12-24` and was deleted. Created fresh `dev` branch (`br-noisy-glade-bijuncis`) from untouched `production` (`br-fancy-wave-bifhrmjr`), updated `.env.local`, and confirmed `production` remains empty (`0` tables).
4. Diagnosed local Prisma `P1001`: DNS returns IPv6 addresses first and IPv6 TCP `5432` times out on this macOS network while IPv4 TCP `5432` connects immediately (`PG SSLRequest reply: S`). Deployed `0001_init` DDL and `_prisma_migrations` row (exact SHA-256 checksum `0d6a5c62db5bb76f6ab2a10549bb37a9f2a25875292f883b316617017283af38`) to `dev` via Neon MCP `run_sql_transaction`.
5. Verified `dev` schema (`17` tables, `64` indexes, `34` FKs, `6` `CHECK` constraints, `BorrowingItem_active_asset_unique_idx` = `1`, `0001_init` recorded), ran live SQL CRUD smoke test (`User`, `Category`, `Equipment`, `StorageBox`, `AuditLog`) + negative constraint/uniqueness checks (`availableQty = -1`, `stockVerified` conservation mismatch, duplicate `normalizedName`, duplicate `StorageBox.code`), and deleted all test rows (`0` rows remaining).
6. Audited server-side RBAC & CSRF guards (`assertSameOrigin`, `requireSession`, `requireMinRole("coordinator")`, `requireRole(["admin"])`, and service-layer `ForbiddenError` checks) across all Phase 2 routes and services. Verified `imageRef` is rendered only as plain text.
7. Verified `npm run typecheck`, `npm run lint`, `npm test` (9 files / 35 tests), `npm run db:validate`, and `npm run build` all pass. Synchronized all 5 `handoff/` documents and committed docs locally (**without pushing**).

---

## 5. Files Created and Modified
- **Created:** `prisma/schema.prisma`, `prisma/migrations/0001_init/migration.sql`, `prisma/migrations/migration_lock.toml`, `src/lib/db/prisma.ts`, `src/lib/auth/oidc.ts`, `src/lib/auth/dev-auth.ts`, `src/app/api/auth/oidc/login/route.ts`, `src/app/api/auth/oidc/callback/route.ts`, `src/app/api/auth/dev-login/route.ts`, `tests/unit/auth-isolation.test.ts`.
- **Modified:** `package.json`, `package-lock.json`, `next.config.ts`, `.env.example`, `src/types/domain.ts`, `src/lib/constants.ts`, `src/lib/auth/session.ts`, `src/schemas/auth.ts`, `src/services/auth.service.ts`, `scripts/bootstrap-admin.ts`, `src/app/api/health/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/page.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/components/auth/LoginForm.tsx`, `src/components/auth/RegisterForm.tsx`, `tests/unit/auth-schemas.test.ts`, `DECISIONS.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ROADMAP.md`, `README.md`, `CHANGELOG.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `PROJECT_PROGRESS.md`, and `handoff/*`.
- **Removed:** `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `src/lib/firebase/*`, `src/app/api/admin/bootstrap/route.ts`, `src/app/api/auth/session/route.ts`, `src/app/api/auth/register/route.ts`.

---

## 6. Testing and Verification
- `prisma validate` (with `.env.local`): **Passed** (`The schema at prisma/schema.prisma is valid`).
- `npm run build` (`next build` — Next.js 15.5.29): **Passed** (exit code 0, all 37 routes/API endpoints built).
- `npm run typecheck` (`tsc --noEmit`): **Passed** (exit code 0, 0 errors).
- `npm run lint` (`eslint .`): **Passed** (exit code 0, 0 errors, 0 warnings).
- `npm run test` (`vitest run`): **Passed** (9 test files / 35 tests: `auth-domains.test.ts` [5], `rbac.test.ts` [4], `auth-schemas.test.ts` [4], `http-security.test.ts` [3], `auth-isolation.test.ts` [5], `user-settings-schemas.test.ts` [4], `category-schemas.test.ts` [3], `equipment-schemas.test.ts` [4], `storage-box-schemas.test.ts` [3]).
- **Live Neon `dev` (`br-noisy-glade-bijuncis`) Verification via MCP SQL:**
  - Schema audit: `17` tables, `64` indexes, `34` foreign keys, `6` `CHECK` constraints, `BorrowingItem_active_asset_unique_idx` = `1`, `0001_init` in `_prisma_migrations`.
  - Live CRUD smoke test (`User` → `Category` → `Equipment` create/update/deactivate → `StorageBox` create/update/deactivate → `AuditLog` → cleanup): **Passed** (`0` rows left in all tested tables).
  - Constraint enforcement block: verified `check_violation` on negative `availableQty` & invalid `stockVerified` conservation, and `unique_violation` on duplicate `Equipment.normalizedName` & `StorageBox.code`.
  - `production` (`br-fancy-wave-bifhrmjr`) safety check: **0 tables** (`[]`).
- **Server-Side RBAC & CSRF Audit:** Confirmed `assertSameOrigin` on all mutating routes, `requireSession()` on authenticated reads, `requireMinRole("coordinator")` on Equipment/StorageBox writes & `includeInactive` reads, `requireRole(["admin"])` on Categories/User role & status/Settings writes, and service-layer `ForbiddenError` re-checks.
- **Git Secret Hygiene:** `git check-ignore -v .env.local .neon` confirmed ignored; zero secrets tracked.

---

## 7. Known Bugs and Limitations
- **Local IPv6 Port 5432 Timeout (Prisma CLI/Client):** DNS for Neon endpoints returns IPv6 addresses first; IPv6 TCP `5432` times out on this macOS network while IPv4 TCP `5432` connects (`PG SSLRequest reply: S`). Prisma CLI/Client hit `P1001` locally on this network, so `0001_init` deploy and live DB CRUD/constraint checks ran over Neon MCP HTTPS SQL instead.
- **Unit 4 & Unit 5 Combined Commit:** Equipment Catalog CRUD (Unit 4) and Storage Box CRUD (Unit 5) were already committed together in `c6da041` (`Project Files`) and pushed in `259775e` before the instruction to commit them separately. Pushed history was intentionally not rewritten.
- **Pending Auth Env & Admin Bootstrap:** `SESSION_SECRET`, `ALLOWED_EMAIL_DOMAINS` (`pwioi.com`), optional `ENABLE_DEV_AUTH=true`, and OIDC credentials are not yet added to `.env.local`, and `npm run bootstrap:admin` has not yet been run on `dev`.
- **Node.js Version for `neon skills` CLI:** `neon skills` requires Node.js `>= 22.20.0` (current environment runs `v22.19.0`), so Neon skills live directly in `.agents/skills/`.
- **Email Delivery Deferred:** Multi-provider email architecture (`ADR-014`) is documented only; no email packages, adapters, or sending logic exist in Phase 2.
- **Minor Observation:** `/api/health` currently returns hardcoded `phase: 1` (update to dynamic/phase 2 in a future cleanup if desired).
- **Phase 3–5 Modules:** Stock locations, individual assets, transactions, requests, borrowing, and returns remain unimplemented pending explicit Phase 3 approval.

---

## 8. Git Information
- **Current Branch:** `main`
- **Remote:** `https://github.com/Dhruv1357/Robotics-Website.git` (pushed through `259775e`; closeout doc commit is **local only, NOT pushed**)
- **Recent Commits:**
  - `259775e`: `chore: merge remote initial commit keeping local README.md`
  - `c6da041`: `Project Files` *(Units 4 & 5 — Equipment Catalog CRUD + Storage Box CRUD)*
  - `f79c6dd`: `feat(phase-2): implement admin category CRUD and audit logging` *(Unit 3)*
  - `d2ba813`: `feat(phase-2): implement user profile, member directory, admin roles, and settings` *(Unit 2)*
  - `f1c3da4`: `feat(phase-2): polish AppShell, UI states, RBAC nav, and real-DB dashboards` *(Unit 1)*
  - `4054c25`: `chore(neon): record dev branch setup, 0001_init migration, and schema verification`
- **Untracked Local Item:** `Robotics-Website/` (separate nested clone — intentionally excluded from Git).
- **Handoff Sync:** `handoff/` copies synchronized and verified (`cmp`).

---

## 9. Next Development Step
1. **Await explicit user approval before starting Phase 3.**
2. **Phase 3 — Inventory Management (only after approval):**
   - Implement `StorageLocation` stock verification & adjustments, box-to-box transfers, `Asset` CRUD for `INDIVIDUAL` equipment, append-only `InventoryTransaction` & `AuditLog` viewers, and Phase 3 concurrency/rollback tests.

---

## 10. Pending Decisions and Blockers
1. **College OIDC Provider Metadata:** Issuer URL, client credentials, and any custom student-ID claim names remain pending college confirmation.
2. **Production Migration Timing:** `production` (`br-fancy-wave-bifhrmjr`) intentionally remains unmigrated (`0` tables) until ready for production deployment.
3. **Phase 3 Approval:** Explicit user approval required before starting Phase 3 or any email implementation (Phase 6).

---

## 11. Overall Project Completion
| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 0** | Repository & Architecture Audit | **Complete** |
| **Phase 1** | Neon PostgreSQL, Prisma, OIDC Foundation & CLI Bootstrap | **Complete & Verified** *(new `dev` branch `br-noisy-glade-bijuncis` migrated)* |
| **Phase 2** | Application Shell Polish, Dashboards, Users, Categories, Equipment & Storage Boxes | **Complete & Verified** *(Units 1–5; awaiting approval for Phase 3)* |
| **Phase 3** | Quantity Stock Locations, Individual Assets, Verification & Transactions | **Not Started (Awaiting Approval)** |
| **Phase 4** | Equipment Requests, Approve & Issue, Direct Checkout & Dashboards | **Not Started** |
| **Phase 5** | Returns, Partial/Damaged/Lost, Project Allocations & Policy Overrides | **Not Started** |
| **Phase 6** | Future Enhancements (Multi-Provider Email `ADR-014`, Reminders, CSV, QR, Analytics, Storage, Deployment) | **Deferred** |
