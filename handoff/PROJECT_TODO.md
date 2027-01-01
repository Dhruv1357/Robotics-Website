# Robotics Lab Management System — Project To-Do & Phase Checklist

> **Project Root:** `/Users/macair/Projects/Robotics Website/` (`ADR-015`, moved from Desktop per `ADR-008` history)
> **Branding Placeholder:** `"Robotics Lab"` (configurable in Admin Settings)
> **Intended College Domain:** `pwioi.com` (configurable in `SystemSetting: auth` / `ALLOWED_EMAIL_DOMAINS`)
> **Inventory Rule:** Keep inventory empty until real data is entered through the Admin Dashboard. Never invent production inventory, box numbers, or member details.

---

## Phase 0: Repository & Architecture Audit
- [x] Inspect codebase, Git state, ADRs, `handoff/` parity, and Firebase usages
- [x] Design Neon PostgreSQL + Prisma schema and provider-independent OIDC migration plan

---

## Phase 1: Database and Application Foundation (Neon + Prisma + OIDC)
- [x] Remove `firebase` / `firebase-admin` packages and `firebase.json`, `firestore.rules`, `firestore.indexes.json`
- [x] Design normalized relational schema (`prisma/schema.prisma`) separating `QUANTITY` (`StorageLocation`) vs `INDIVIDUAL` (`Asset`) tracking
- [x] Validate Prisma schema (`prisma validate`), generate Prisma Client (`prisma generate`), and create initial SQL migration (`prisma/migrations/0001_init/migration.sql`) with SQL `CHECK` constraints and partial unique index on active `BorrowingItem.assetId`
- [x] Implement server-only Prisma singleton (`src/lib/db/prisma.ts`) and Docker-compatible `output: "standalone"` (`next.config.ts`)
- [x] Implement provider-independent OIDC Authorization Code + PKCE + JWKS module (`src/lib/auth/oidc.ts`, `/api/auth/oidc/login`, `/api/auth/oidc/callback`)
- [x] Implement DB-backed HTTP-only `__session` cookie management with revocation (`src/lib/auth/session.ts`, `/api/auth/logout`, `/api/auth/me`)
- [x] Implement strictly isolated development-only auth (`src/lib/auth/dev-auth.ts`, `/api/auth/dev-login`) disabled in production
- [x] Migrate first-admin bootstrap strictly to protected one-time CLI (`scripts/bootstrap-admin.ts`; removed public `/api/admin/bootstrap`)
- [x] Update `.env.example`, `/api/health`, `/login`, `/register`, unit tests, ADRs (`ADR-010`..`ADR-013`), and docs
- [x] Link Neon project `curly-hat-22770908` (`org-restless-sky-97821215`), configure Neon MCP server + `.agents/skills/`, and align `prisma/schema.prisma` to `DATABASE_URL_UNPOOLED`
- [x] Recreate Neon `dev` branch (`br-noisy-glade-bijuncis`) after `br-gentle-unit-bify8t0g` expired (`2026-12-24`), update `.env.local`, deploy `0001_init` to `dev` only (`17` tables, `64` indexes, `34` FKs, `6` `CHECK` constraints, `BorrowingItem_active_asset_unique_idx`), confirm `production` untouched (`0` tables), and verify `.env.local` / `.neon` Git exclusions
- [x] **Local authentication readiness:** Configure missing `SESSION_SECRET`, `ALLOWED_EMAIL_DOMAINS=pwioi.com`, and safe `ENABLE_DEV_AUTH=false` in ignored `.env.local`; verify the first-admin CLI on disposable development accounts, one-winner concurrent bootstrap, re-bootstrap lock, and production dev-auth rejection.
- [ ] **Real College SSO & Administrator:** Confirm issuer/client credentials/redirect URI and provider claims; provision the actual first administrator only when the user identifies the account and confirms the target environment. Production remains unmigrated.

### Ongoing Documentation Maintenance (Every Session)
- [x] Keep root-level tracking docs (`PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`) authoritative and synchronize `handoff/` copies after every session's updates (`ADR-009`)
- [x] Document future multi-provider email architecture (`ADR-014`: Resend primary, Brevo fallback, extensible adapters, error classification, idempotency, delivery logs, env-only keys, configurable quotas) — **not implemented in Phase 2**

---

## Phase 2: Application Shell and Basic Management
- [x] **Application Shell & Role-Based Navigation** (`f1c3da4`)
  - [x] Align `AppShell` navigation items with Member, Coordinator, and Admin MVP workflows
  - [x] Real-DB Member, Coordinator, and Admin dashboards (empty-state safe, zero fake stats)
- [x] **User & Role Management** (`d2ba813`)
  - [x] Member profile view/edit (`GET/PATCH /api/users/me`, `/members/profile`)
  - [x] Coordinator/Admin member directory (`GET /api/users`, `/members`)
  - [x] Admin role & status management (`PATCH /api/users/[id]/role`, `PATCH /api/users/[id]/status`, `/admin/users`, audit logged)
- [x] **Categories Management** (`f79c6dd`)
  - [x] Category Zod schemas, service, and API (`GET/POST /api/categories`, `PATCH/DELETE /api/categories/[id]`, Admin-only writes)
- [x] **Equipment Catalog CRUD** (`c6da041`, combined with Storage Boxes before split request)
  - [x] Equipment Zod schemas & service supporting `trackingType` (`QUANTITY` | `INDIVIDUAL`), `stockVerified: false` default, tracking-mode immutability once linked, and optional plain-text `imageRef`
  - [x] `GET/POST /api/equipment` and `GET/PATCH /api/equipment/[id]`, `/inventory` & `/inventory/[id]` UI
- [x] **Storage Boxes Management** (`c6da041`, combined with Equipment Catalog before split request)
  - [x] StorageBox Zod schemas & service (`code`, `name`, `physicalLocation`, `description`, `notes`, `quantityVerificationStatus: UNVERIFIED` default)
  - [x] `GET/POST /api/storage-boxes` and `GET/PATCH /api/storage-boxes/[id]` (Admin & Coordinator writes, Member reads), `/storage` & `/storage/[id]` UI
- [x] **Admin System Settings** (`d2ba813`)
  - [x] `GET/PATCH /api/admin/settings` for `branding` and `auth` (`allowedEmailDomains`, `pwioi.com`) + `/admin/settings` UI with `AuditLog`
- [x] Phase 2 verification: `typecheck`, `lint`, `test` (9 files / 35 tests), `prisma validate`, `next build`, RBAC/CSRF audit, and live Neon `dev` SQL CRUD + constraint verification (`0` rows left after cleanup)
- [x] **Phase 2 stabilization (2026-12-30):** Confirm active Neon `dev` branch and both endpoint mappings; IPv4/IPv6 SSLRequest, pooled/direct Prisma SELECT 1, `npm run db:migrate:status`, 62 real HTTP/auth/CRUD/RBAC/dashboard/audit checks and complete temporary-data cleanup passed.
- [x] Harden verified email, OIDC issuer/expiry/userinfo subject and account binding, fail-closed domains, strict development-only auth, and serializable first-admin bootstrap (ADR-016).
- [x] Final verification: typecheck, lint, 11 test files / 45 tests, `npm run db:validate`, `npm run db:migrate:status`, isolated `npm run build`, and standalone production dev-login 403 with the flag true and no database configured.
- [x] Commit stabilization locally on `Dhruv` only; synchronize five handoff files. No GitHub push.
- [ ] Actual college OIDC integration remains blocked on provider details and real administrator identity.

---

## UI polish (presentation only — separate from new phases)
- [x] **Unit 1:** Premium glass Light/System/Dark switch and smooth theme transitions, redesigned homepage and authentication/onboarding views with original robotics schematic; test desktop, mobile and theme persistence.
- [x] **Unit 1 follow-up:** Remove System option, refine Light/Dark glass control and migrate legacy preferences; polish public pages and shared surfaces; verify accessibility, persistence, mobile layout and regression tests.
- [x] Review Unit 1 and follow-up with Dhruv; pushed and merged in PR #2 (`2a73cec`).
- [x] **Unit 2:** Responsive role-aware dashboard and collapsible desktop sidebar, accessible mobile drawer, live metric cards and empty-state-safe verification/activity, visual review file for all three roles; verify Member/Coordinator live and Admin component rendering.
- [x] **Unit 2 follow-up (superseded):** Removed the rejected miniature dashboard showcase and restored Dhruv’s preferred original robot-arm homepage. Use the full signed-in dashboard for testing.
- [x] Premium motion refinement: two-position elastic liquid-glass lens, original artwork shared-element sign-in animation, accessible fallback and actual dashboard arrival; verified on desktop/mobile and isolated test login.
- [x] Motion follow-up from the 12:10:37 PM screen recording: golden light-mode glass lens on every page and successful local sign-in progress presentation, with real failure and reduced-motion handling.
- [x] Push reviewed dashboard, restored homepage, isolated test setup and previous visual motion to remote Dhruv at `7498d88` with user approval.
- [x] Add original robotics schematics and circuit styling. (Loading on navigation was superseded by the credential-only requirement.)
- [x] Restore the original immediate sign-in artwork morph; use a 2-second synchronized rover, percentage and progress bar only after credential submission, with real verification and failure handling.
- [x] Smooth the recorded artwork morph, rover motion and real dashboard reveal; reduce local test form scrolling, preserve reduced-motion fallback and verified route timeout.
- [x] Dhruv reviewed and merged PRs #3 and #4; latest merged Phase 2 checkpoint `58ed875`.
- [x] Set up separately isolated localhost-only test database and explicitly approved disposable Member/Coordinator/Admin identities. Verified real dashboard and role permissions; keep production auth protected.
- [ ] Test active workflows with Dhruv in the isolated local test app before integrating real college SSO.

---

## Phase 3: Inventory Management (Implemented Locally — Awaiting Review)
- [x] Preserve merged Phase 2 checkpoint as local tags, and back up isolated local PostgreSQL before seeding. No production changes.
- [x] **Quantity-Based Stock Locations (`StorageLocation`)** — initial complete physical verification, absolute count correction, checked arithmetic, atomic box-to-box transfers, stale/duplicate protection.
- [x] **Individual Asset Tracking (`Asset`)** — unique registration, full asset verification, condition/location/status updates, explicit retirement, consistent aggregate counts.
- [x] **Whole-box quantity verification** — confirms current recorded physical contents and invalidates on changes.
- [x] **Append-Only Inventory Ledger & Audit Logs** — stock and asset transaction + audit in one Serializable write, history and admin audit viewers with role enforcement.
- [x] **Concurrency and rollback:** 91 unit tests, 63 live isolated PostgreSQL/API assertions, browser role checks, typecheck, lint and isolated production build. Idempotent sample data installed; QA artifacts cleaned.
- [x] Robotics command-center UI follow-up: illustrated card/list catalogs, replayable arm, actual verification probe, nonblocking mechanical stock/asset feedback, responsive and accessible motion.
- [ ] Dhruv to review locally and authorize GitHub push; Dhruv creates and merges PR. Phase 4 awaits explicit approval.

---

## Phase 4: Requests and Borrowing
- [ ] **Equipment Requests (`EquipmentRequest`)**
  - [ ] Member request submission, listing, cancellation (`POST /api/requests`, `GET /api/requests`, `POST /api/requests/[id]/cancel`)
- [ ] **Coordinator Approval, Issuance & Direct Checkout**
  - [ ] Request rejection with reason (`POST /api/requests/[id]/reject`)
  - [ ] Atomic **Approve & Issue** (`POST /api/requests/[id]/approve-issue`) with idempotency key, row-level locking, `Borrowing` + `BorrowingItem` creation, stock deduction, and `InventoryTransaction`
  - [ ] Direct checkout (`POST /api/borrows/direct-checkout`)
- [ ] Borrowing dashboards & Phase 4 concurrency/duplicate-issue tests

---

## Phase 5: Returns and Allocations
- [ ] **Return Initiation & Coordinator Verification**
  - [ ] Member return initiation (`POST /api/borrows/[id]/returns` -> `PENDING_VERIFICATION`)
  - [ ] Coordinator physical verification (`POST /api/borrows/[id]/returns/[returnId]/verify`) supporting full, partial, damaged, and lost quantities (never restoring damaged/lost stock)
- [ ] **Project Allocations & Policy Overrides**
  - [ ] `PROJECT_ALLOCATION` vs `RETURN_EXPECTED` separation and post-checkout policy override (`PATCH /api/borrows/[id]/policy`) with mandatory audit reason
  - [ ] Due date edits & `ExtensionRequest` workflow (`POST /api/borrows/[id]/extensions`, review endpoint)
- [ ] Phase 5 partial, damaged, lost, and policy-override tests

---

## Phase 6: Future Enhancements (Deferred Until Explicitly Approved)
- [ ] **Multi-Provider Email Delivery & Notifications (`ADR-014` — DO NOT implement before Phase 6 approval):**
  - [ ] Provider-independent email service interface
  - [ ] Separate provider adapters: **Resend** (primary), **Brevo** (fallback), extensible future adapters
  - [ ] Configurable provider priority, failover, and free/low-cost tier quotas/restrictions
  - [ ] Normalized error classification (fail over on auth/config errors, `429`, `5xx`, timeouts, outages; do **not** retry permanent recipient/content errors through another provider)
  - [ ] Idempotency keys, delivery state tracking, and provider-specific per-attempt delivery logs
  - [ ] Server-side environment variable storage for all API keys (never exposed to browser or committed)
- [ ] Automated email/SMS reminders & configurable reminder schedules
- [ ] CSV bulk import/export & analytics dashboards
- [ ] QR codes for storage boxes & individual assets
- [ ] Provider-independent file upload adapter integration
- [ ] Production deployment, domain configuration, and optional `pgvector` evaluation
