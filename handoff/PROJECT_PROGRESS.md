# Robotics Lab Management System — Development Progress

## 1. Project Overview
A modular monolithic inventory and equipment management platform for a college robotics club built with Next.js App Router, strict TypeScript, Tailwind CSS v4, Prisma ORM, Neon PostgreSQL, and provider-independent OIDC authentication. Branding uses the configurable placeholder `"Robotics Lab"`, the intended college domain is `pwioi.com` (configurable), and inventory remains intentionally empty until real stock and storage box data are entered through the system.

---

## 2. Current Development Phase
- **Current Phase:** Phase 1 Complete & Verified (Neon PostgreSQL + Prisma + Provider-Independent OIDC Foundation)
- **Next Phase:** Phase 2 — Application Shell Polish, Real-DB Dashboards, User Management, Categories, Equipment Catalog & Storage Boxes
- **Project Root:** `/Users/macair/Desktop/Robotics Website/`
- **Handoff Folder:** `/Users/macair/Desktop/Robotics Website/handoff/` (tracked in Git; synchronized copies of `PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`)
- **Status:** Firebase dependencies and config files were completely removed and replaced with Neon PostgreSQL + Prisma schema/migration (`0001_init`), server-only Prisma client, provider-independent OIDC PKCE/JWKS module, DB-backed revocable `__session` cookies, strictly isolated dev-only auth, and CLI-only first-admin bootstrap. All code checks (`prisma validate`, `prisma generate`, `typecheck`, `lint`, `test` — 5 files / 21 tests, `build` — 22 routes) passed. Live Neon database migration (`npm run db:migrate:deploy`) is pending `DATABASE_URL` / `DIRECT_URL` configuration. Ready for user review before Phase 2.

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

## 4. Latest Development Session
1. Completed Phase 0 audit of the repository, Firebase dependencies, ADRs, `handoff/` parity, and Git state; received user approval with 8 explicit corrections to proceed with Phase 1 only.
2. Uninstalled `firebase` and `firebase-admin`; installed `@prisma/client@^6.19.3`, `jose@^6.3.1`, and `prisma@^6.19.3`; removed `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `src/lib/firebase/`, `/api/admin/bootstrap`, `/api/auth/session`, and `/api/auth/register`.
3. Created `prisma/schema.prisma`, validated it (`prisma validate`), generated Prisma Client (`prisma generate`), and generated `prisma/migrations/0001_init/migration.sql` with database-level `CHECK` constraints and partial unique index locking.
4. Implemented `src/lib/db/prisma.ts`, `src/lib/auth/oidc.ts`, `src/lib/auth/dev-auth.ts`, DB-backed `src/lib/auth/session.ts`, `src/services/auth.service.ts`, updated `scripts/bootstrap-admin.ts`, `/api/health`, `/api/auth/oidc/{login,callback}`, `/api/auth/dev-login`, `/api/auth/logout`, `/login`, `/register`, and `next.config.ts` (`output: "standalone"`).
5. Updated `tests/unit/auth-schemas.test.ts` and added `tests/unit/auth-isolation.test.ts`; verified zero Firebase references remain in source/tests/config.
6. Verified `npm run build`, `npm run typecheck`, `npm run lint`, and `npm run test` all pass.
7. Updated all documentation and ADRs, synchronized `handoff/` with `cmp -s` / `shasum -a 256` parity, and committed Phase 1 locally on `main`.

---

## 5. Files Created and Modified
- **Created:** `prisma/schema.prisma`, `prisma/migrations/0001_init/migration.sql`, `prisma/migrations/migration_lock.toml`, `src/lib/db/prisma.ts`, `src/lib/auth/oidc.ts`, `src/lib/auth/dev-auth.ts`, `src/app/api/auth/oidc/login/route.ts`, `src/app/api/auth/oidc/callback/route.ts`, `src/app/api/auth/dev-login/route.ts`, `tests/unit/auth-isolation.test.ts`.
- **Modified:** `package.json`, `package-lock.json`, `next.config.ts`, `.env.example`, `src/types/domain.ts`, `src/lib/constants.ts`, `src/lib/auth/session.ts`, `src/schemas/auth.ts`, `src/services/auth.service.ts`, `scripts/bootstrap-admin.ts`, `src/app/api/health/route.ts`, `src/app/api/auth/logout/route.ts`, `src/app/page.tsx`, `src/app/(auth)/login/page.tsx`, `src/app/(auth)/register/page.tsx`, `src/components/auth/LoginForm.tsx`, `src/components/auth/RegisterForm.tsx`, `tests/unit/auth-schemas.test.ts`, `DECISIONS.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ROADMAP.md`, `README.md`, `CHANGELOG.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `PROJECT_PROGRESS.md`, and `handoff/*`.
- **Removed:** `firebase.json`, `firestore.rules`, `firestore.indexes.json`, `src/lib/firebase/*`, `src/app/api/admin/bootstrap/route.ts`, `src/app/api/auth/session/route.ts`, `src/app/api/auth/register/route.ts`.

---

## 6. Testing and Verification
- `prisma validate`: **Passed** (`The schema at prisma/schema.prisma is valid`).
- `prisma generate`: **Passed** (Prisma Client v6.19.3 generated).
- `npm run build` (`next build` — Next.js 15.5.29): **Passed** (exit code 0, 22 routes compiled).
- `npm run typecheck` (`tsc --noEmit`): **Passed** (exit code 0, 0 errors).
- `npm run lint` (`eslint .`): **Passed** (exit code 0, 0 errors, 0 warnings).
- `npm run test` (`vitest run`): **Passed** (5 test files / 21 tests passed: `auth-domains.test.ts` [5], `rbac.test.ts` [4], `auth-schemas.test.ts` [4], `http-security.test.ts` [3], `auth-isolation.test.ts` [5]).
- **Firebase Reference Scan:** `grep -rn -i -E "firebase|firestore" src scripts tests package.json .env.example` returned zero matches (`NO_FIREBASE_REFERENCES_FOUND`).
- **Live Neon Migration:** **Not yet run** (no `.env.local` / `DATABASE_URL` configured yet; offline SQL migration `0001_init` is prepared and ready for `npm run db:migrate:deploy`).

---

## 7. Known Bugs and Limitations
- **Unconfigured Live Neon Database:** `.env.local` is not yet configured with `DATABASE_URL` and `DIRECT_URL`, so live PostgreSQL connectivity and `prisma migrate deploy` have not been executed against a live database yet.
- **Pending College OIDC Provider Details:** `OIDC_ISSUER`, `OIDC_CLIENT_ID`, `OIDC_CLIENT_SECRET`, and `SESSION_SECRET` remain unconfigured until the college identity provider is confirmed; local development uses the isolated dev-auth flow when `ENABLE_DEV_AUTH=true` in non-production environments.
- **Phase 2–5 Modules:** Routes beyond `/login`, `/register`, `/verify-email`, and the empty-state `/dashboard` shell remain RBAC-protected placeholders pending Phase 2+ approval.

---

## 8. Git Information
- **Current Branch:** `main`
- **Previous Commit:** `985bc8f` (`docs: align phase 1 tracking docs and document handoff policy`)
- **Initial Commit:** `e4e3e08aec7eec64f5c227e1a54dd9598d060e68` (`chore: initialize phase 1 foundation and project tracking`)
- **Remote / Push Status:** Local-only repository (not pushed to GitHub).
- **Handoff Sync:** `handoff/` copies synchronized and verified before committing Phase 1.

---

## 9. Next Development Step
1. **Before or during Phase 2 (when Neon credentials are ready):**
   - Add `DATABASE_URL`, `DIRECT_URL`, and `SESSION_SECRET` to `.env.local`, run `npm run db:migrate:deploy`, and run `npm run bootstrap:admin -- --email <admin>@pwioi.com --domain pwioi.com`.
2. **Phase 2 — Application Shell and Basic Management (upon explicit user approval):**
   - Align `AppShell` navigation, implement real-DB role dashboards, user/role management (`/members`, `/members/profile`, `/admin/users`), Categories CRUD, Equipment Catalog CRUD (`stockVerified` support), Storage Boxes CRUD, and Admin Settings (`branding`, `auth`).

---

## 10. Pending Decisions and Blockers
1. **Neon PostgreSQL Connection Strings:** Needed in `.env.local` to run live `prisma migrate deploy` and integration tests against PostgreSQL.
2. **College OIDC Provider Metadata:** Issuer URL, client credentials, and any custom student-ID claim names remain pending college confirmation.

---

## 11. Overall Project Completion
| Phase | Scope | Status |
| :--- | :--- | :--- |
| **Phase 0** | Repository & Architecture Audit | **Complete** |
| **Phase 1** | Neon PostgreSQL, Prisma, OIDC Foundation & CLI Bootstrap | **Complete & Verified** *(offline migration `0001_init` ready; live Neon deploy pending DB URL)* |
| **Phase 2** | Application Shell Polish, Dashboards, Users, Categories, Equipment & Storage Boxes | **Not Started (Next)** |
| **Phase 3** | Quantity Stock Locations, Individual Assets, Verification & Transactions | **Not Started** |
| **Phase 4** | Equipment Requests, Approve & Issue, Direct Checkout & Dashboards | **Not Started** |
| **Phase 5** | Returns, Partial/Damaged/Lost, Project Allocations & Policy Overrides | **Not Started** |
| **Phase 6** | Future Enhancements (Reminders, CSV, QR, Analytics, Storage, Deployment) | **Deferred** |
