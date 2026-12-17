# Robotics Lab Management System — Development Progress

## 1. Project Overview
A modular monolithic inventory and equipment management platform for a college robotics club built with Next.js App Router, strict TypeScript, Tailwind CSS v4, Prisma ORM, Neon PostgreSQL, and provider-independent OIDC authentication. Branding uses the configurable placeholder `"Robotics Lab"`, the intended college domain is `pwioi.com` (configurable), and inventory remains intentionally empty until real stock and storage box data are entered through the system.

---

## 2. Current Development Phase
- **Current Phase:** Phase 1 Complete — Neon `dev` Branch Migrated & Verified (Pre-Phase 2)
- **Next Phase:** Phase 2 — Application Shell Polish, Real-DB Dashboards, User Management, Categories, Equipment Catalog & Storage Boxes
- **Project Root:** `/Users/macair/Desktop/Robotics Website/`
- **Handoff Folder:** `/Users/macair/Desktop/Robotics Website/handoff/` (tracked in Git; synchronized copies of `PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`)
- **Status:** Created Neon `dev` branch (`br-gentle-unit-bify8t0g`, TTL expires `2026-12-24T06:39:07Z`) from `production` (`br-fancy-wave-bifhrmjr`), switched `.neon` and `.env.local` to `dev` (`DATABASE_URL` pooled + `DATABASE_URL_UNPOOLED` direct), deployed `0001_init` to `dev` only, verified all `17` tables, `64` indexes (including `BorrowingItem_active_asset_unique_idx`), `34` foreign keys, and `6` `CHECK` constraints, and confirmed `production` remains untouched (`0` tables). `.env.local` and `.neon` are confirmed gitignored with zero secrets tracked. Ready for user approval to begin Phase 2.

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
1. Inspected `.neon` and `neon branches list` for project `curly-hat-22770908` (`org-restless-sky-97821215`): confirmed only `[default] production` (`br-fancy-wave-bifhrmjr`) existed.
2. Created and checked out Neon branch `dev` (`br-gentle-unit-bify8t0g`, expires `2026-12-24T06:39:07Z`) via `neon checkout dev --create --env .env.local`, updating `.neon` to `dev` and populating `.env.local` with `dev`'s pooled `DATABASE_URL` and direct `DATABASE_URL_UNPOOLED`.
3. Validated `prisma/schema.prisma`, applied `0001_init` strictly to `dev` (`npx prisma migrate deploy`), and confirmed `npx prisma migrate status` reports `Database schema is up to date!`.
4. Inspected the live `dev` database (`neondb`, `public` schema): verified connectivity (`SELECT 1`), `17` tables (16 app tables + `_prisma_migrations`), `6` SQL `CHECK` constraints, `34` foreign keys, `17` primary keys, and `64` indexes including partial unique index `BorrowingItem_active_asset_unique_idx`.
5. Confirmed `production` (`br-fancy-wave-bifhrmjr`) remains untouched (`0` public tables), verified `.env.local` and `.neon` are gitignored (`git check-ignore` / `git ls-files`), verified `typecheck`, `lint`, and `test` (5 files / 21 tests), synchronized `handoff/`, and committed locally.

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
- **Live Neon `dev` Migration & Schema Verification:**
  - `npx prisma validate` & `npx prisma migrate deploy` on `dev` (`br-gentle-unit-bify8t0g`): **Passed** (`0001_init` applied; `prisma migrate status`: `Database schema is up to date!`).
  - `dev` Connectivity & Schema Audit: `SELECT 1` succeeded; `17` tables, `34` foreign keys, `6` `CHECK` constraints (`Equipment`, `StorageLocation`, `EquipmentRequest`, `BorrowingItem`, `ReturnSubmissionItem`), and `64` indexes (including `BorrowingItem_active_asset_unique_idx`) verified.
  - `production` Safety Check: Verified `0` tables in `public` on `production` (`br-fancy-wave-bifhrmjr`).
  - Git Secret Hygiene: `git check-ignore -v .env.local .neon` confirmed ignored; `git ls-files .env.local .neon` returned empty.

---

## 7. Known Bugs and Limitations
- **Dev Branch TTL:** Neon `dev` (`br-gentle-unit-bify8t0g`) was created with the `neon.ts` `7d` TTL policy and expires `2026-12-24T06:39:07Z` (can be recreated or re-checked out from `neon.ts` / `production` when needed).
- **Pending Auth Env & Admin Bootstrap:** `SESSION_SECRET`, `ALLOWED_EMAIL_DOMAINS` (`pwioi.com`), and optional `ENABLE_DEV_AUTH=true` are not yet added to `.env.local`, and `npm run bootstrap:admin` has not yet been run on `dev`.
- **Node.js Version for `neon skills` CLI:** `neon skills` requires Node.js `>= 22.20.0` (current environment runs `v22.19.0`), so Neon skills live directly in `.agents/skills/`.
- **Pending College OIDC Provider Details:** `OIDC_ISSUER`, `OIDC_CLIENT_ID`, and `OIDC_CLIENT_SECRET` remain unconfigured until the college identity provider is confirmed.
- **Phase 2–5 Modules:** Routes beyond `/login`, `/register`, `/verify-email`, and the empty-state `/dashboard` shell remain RBAC-protected placeholders pending Phase 2+ approval.

---

## 8. Git Information
- **Current Branch:** `main`
- **Neon Setup Commit:** `b08d83254342a41864dd42e892132618379940ed` (`chore(neon): link project, install agent skills, and align Prisma unpooled URL`)
- **Phase 1 Migration Commit:** `61e62609138c19a35ae03365804ba96f0c4c5af6` (`feat(phase-1): migrate foundation to Neon PostgreSQL, Prisma, and provider-independent OIDC`)
- **Initial Commit:** `e4e3e08aec7eec64f5c227e1a54dd9598d060e68` (`chore: initialize phase 1 foundation and project tracking`)
- **Remote / Push Status:** Local-only repository (not pushed to GitHub).
- **Handoff Sync:** `handoff/` copies synchronized and verified.

---

## 9. Next Development Step
1. **Phase 2 — Application Shell and Basic Management (upon explicit user approval):**
   - Add `SESSION_SECRET`, `ALLOWED_EMAIL_DOMAINS="pwioi.com"`, and local `ENABLE_DEV_AUTH=true` to `.env.local` and run `npm run bootstrap:admin` on `dev`.
   - Align `AppShell` navigation, implement real-DB role dashboards, user/role management (`/members`, `/members/profile`, `/admin/users`), Categories CRUD, Equipment Catalog CRUD (`stockVerified` support), Storage Boxes CRUD, and Admin Settings (`branding`, `auth`).

---

## 10. Pending Decisions and Blockers
1. **College OIDC Provider Metadata:** Issuer URL, client credentials, and any custom student-ID claim names remain pending college confirmation.
2. **Production Migration Timing:** `production` (`br-fancy-wave-bifhrmjr`) intentionally remains unmigrated (`0` tables) until MVP/Phase milestones are ready for production deployment.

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
