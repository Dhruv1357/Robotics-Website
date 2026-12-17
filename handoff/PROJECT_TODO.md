# Robotics Lab Management System — Project To-Do & Phase Checklist

> **Project Root:** `/Users/macair/Desktop/Robotics Website/`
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
- [x] Update `.env.example`, `/api/health`, `/login`, `/register`, unit tests (5 files / 21 tests), ADRs (`ADR-010`..`ADR-013`), and docs
- [x] Run `typecheck`, `lint`, `test`, and `build` with zero errors
- [x] Link Neon project `curly-hat-22770908` (`org-restless-sky-97821215`), configure Neon MCP server + `.agents/skills/` (`neon`, `neon-postgres`, `postgres-best-practices`), align `prisma/schema.prisma` to `DATABASE_URL_UNPOOLED`, and verify live Neon connectivity via `prisma migrate status`
- [x] Create Neon `dev` branch (`br-gentle-unit-bify8t0g`) from `production`, point `.env.local` to `dev` pooled/unpooled URLs, deploy `0001_init` to `dev` only (`17` tables, `6` `CHECK` constraints, `64` indexes verified), confirm `production` untouched (`0` tables), and verify `.env.local` / `.neon` Git exclusions
- [ ] **Pending App Auth & Admin Bootstrap:** Set `SESSION_SECRET` / `ALLOWED_EMAIL_DOMAINS` (`pwioi.com`) / `ENABLE_DEV_AUTH` in `.env.local`, and run `npm run bootstrap:admin` against `dev` when ready (keep `production` unmigrated until Phase 2+ / production promotion)

### Ongoing Documentation Maintenance (Every Session)
- [x] Keep root-level tracking docs (`PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`) authoritative and synchronize `handoff/` copies after every session's updates (`ADR-009`)

---

## Phase 2: Application Shell and Basic Management
- [ ] **Application Shell & Role-Based Navigation**
  - [ ] Align `AppShell` navigation items with Member, Coordinator, and Admin MVP workflows
  - [ ] Real-DB Member, Coordinator, and Admin dashboards (empty-state safe, zero fake stats)
- [ ] **User & Role Management**
  - [ ] Member profile view/edit (`GET/PATCH /api/users/me`, `/members/profile`)
  - [ ] Coordinator/Admin member directory (`GET /api/users`, `/members`)
  - [ ] Admin role & status management (`PATCH /api/users/[id]/role`, `PATCH /api/users/[id]/status`, `/admin/users`, audit logged)
- [ ] **Categories Management**
  - [ ] Category Zod schemas, service, and API (`GET/POST /api/categories`, `PATCH/DELETE /api/categories/[id]`, Admin-only writes)
- [ ] **Equipment Catalog CRUD**
  - [ ] Equipment Zod schemas & service supporting `trackingType` (`QUANTITY` | `INDIVIDUAL`), `stockVerified: false` default, and optional provider-independent `imageRef`
  - [ ] `GET/POST /api/equipment` and `GET/PATCH /api/equipment/[id]`, `/inventory` catalog & detail UI
- [ ] **Storage Boxes Management**
  - [ ] StorageBox Zod schemas & service (`code`, `name`, `physicalLocation`, `description`, `notes`, `quantityVerificationStatus`)
  - [ ] `GET/POST /api/storage-boxes` and `GET/PATCH /api/storage-boxes/[id]` (Admin & Coordinator writes, Member reads), `/storage` UI
- [ ] **Admin System Settings**
  - [ ] `GET/PATCH /api/admin/settings` for `branding` and `auth` (`allowedEmailDomains`, `pwioi.com`) + `/admin/settings` UI with `AuditLog`
- [ ] Phase 2 unit/integration tests (`typecheck`, `lint`, `test`, `build`)

---

## Phase 3: Inventory Management
- [ ] **Quantity-Based Stock Locations (`StorageLocation`)**
  - [ ] Initial stock verification and adjustments (`POST /api/equipment/[id]/adjust-stock`) enforcing `sum(StorageLocation.quantityAvailable) === Equipment.availableQty`
  - [ ] Transactional box-to-box transfers (`POST /api/storage-boxes/transfer`)
- [ ] **Individual Asset Tracking (`Asset`)**
  - [ ] Asset CRUD (`POST /api/assets`, `PATCH /api/assets/[id]`) restricted to `INDIVIDUAL` equipment
- [ ] **Append-Only Inventory Ledger & Audit Logs**
  - [ ] `InventoryTransaction` created inside every stock-changing transaction
  - [ ] Inventory correction workflow & `/inventory-history` / `/admin/audit-logs` viewer
- [ ] Phase 3 concurrency, invariant, and rollback tests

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
- [ ] Automated email/SMS reminders & configurable reminder schedules
- [ ] CSV bulk import/export & analytics dashboards
- [ ] QR codes for storage boxes & individual assets
- [ ] Provider-independent file upload adapter integration
- [ ] Production deployment, domain configuration, and optional `pgvector` evaluation
