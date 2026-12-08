# Robotics Lab Management System — Project To-Do & Phase Checklist

> **Project Root:** `/Users/macair/Desktop/Robotics Website/`
> **Branding Placeholder:** `"Robotics Lab"` (configurable in Phase 2 Admin Settings)
> **Inventory Rule:** Keep inventory empty until real data is entered through the Admin Dashboard. Never invent production inventory, box numbers, or member details.

---

## Phase 1: Project Foundation & Authentication
- [x] Finalize system architecture, Firestore collection schemas, state machines, security model, and 8-phase roadmap (`ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ROADMAP.md`)
- [x] Initialize Next.js App Router project (`package.json`, `next.config.ts`)
- [x] Configure strict TypeScript (`strict`, `noUncheckedIndexedAccess`, `noImplicitOverride` in `tsconfig.json`)
- [x] Configure Tailwind CSS v4 and shadcn/ui-style base primitives (`button`, `input`, `label`, `card`, `badge`)
- [x] Configure Firebase Client SDK wrapper (`src/lib/firebase/client.ts`) and server-only Firebase Admin SDK singleton (`src/lib/firebase/admin.ts`)
- [x] Create `firebase.json`, default-deny `firestore.rules`, and `firestore.indexes.json`
- [x] Implement college email domain validation with fail-closed behavior (`src/lib/auth/domains.ts`)
- [x] Implement hierarchical RBAC helpers and route access checks (`src/lib/auth/rbac.ts`)
- [x] Implement HTTP-only `__session` cookie authentication (`/api/auth/session`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/me`)
- [x] Implement secure self-locking first-admin bootstrap (`scripts/bootstrap-admin.ts` & `POST /api/admin/bootstrap`)
- [x] Build dark-first responsive shell (`AppShell`, `ThemeToggle` supporting Dark/Light/System, `EmptyState`, skip link, mobile drawer)
- [x] Build authentication UI pages (`/login`, `/register`, `/verify-email`) and role-gated placeholder route shells
- [x] Add Phase 1 unit tests (`auth-domains`, `rbac`, `auth-schemas`, `http-security`)
- [x] Run Phase 1 verification inside `/Users/macair/Desktop/Robotics Website/` (`typecheck`, `lint`, `test` — 4 files / 16 tests, `build` — 22 routes)
- [x] Initialize local Git repository (`main`) in `/Users/macair/Desktop/Robotics Website/` and create initial commit (`e4e3e08aec7eec64f5c227e1a54dd9598d060e68`)
- [x] Create centralized `/Users/macair/Desktop/Robotics Website/handoff/` folder tracked in Git and synchronize the five core tracking documents (`PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`) with SHA-256 / `cmp` parity verification (`4acaa54f101c775f73c4425d76af6dd790f428ac`)

### Ongoing Documentation Maintenance (Every Session)
- [x] Keep root-level tracking docs (`PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`) as the authoritative source of truth and synchronize `handoff/` copies after every session's updates (see `ADR-009`)

---

## Phase 2: Member Profiles, Equipment Catalog, Categories, Storage Boxes & Admin Settings
- [ ] **Member Profile Management**
  - [ ] Zod schemas & server service for profile updates (`fullName`, `studentId`, `department`, `academicYear`, `photoUrl`, `phone`)
  - [ ] `GET/PATCH /api/users/me` and `/members/profile` UI
  - [ ] Member directory (`GET /api/users`, `GET /api/users/[id]`, `/members`, `/members/[id]`) scoped to Coordinator/Admin permissions (never expose contact details publicly)
  - [ ] Admin user management (`PATCH /api/users/[id]/role`, `PATCH /api/users/[id]/status`, `/admin/users` UI, custom claim sync)
- [ ] **Categories Management**
  - [ ] Category Zod schemas, Firestore repository, and service (`categories` collection)
  - [ ] `GET/POST /api/categories` and `PATCH/DELETE /api/categories/[id]` (Admin-only writes)
- [ ] **Equipment Catalog CRUD**
  - [ ] Equipment Zod schemas & service supporting `trackingMode` (`quantity` | `individual`), `unit`, `minStockThreshold`, `isActive` (archive)
  - [ ] Explicit `stockVerified: false` ("Unknown / Unverified") state for initial catalog setup (never treated as `0` verified stock or checkout-eligible)
  - [ ] `GET/POST /api/equipment` and `GET/PATCH /api/equipment/[id]`
  - [ ] Searchable/filterable `/inventory` catalog page with empty states and `/inventory/[id]` detail page
- [ ] **Storage Boxes Management**
  - [ ] Storage box Zod schemas & service (`boxNumber`, `shelfLocation`, `compartment`, `description`, `isActive`)
  - [ ] `GET/POST /api/storage-boxes` and `GET/PATCH /api/storage-boxes/[id]`
  - [ ] `/storage` list & box-number search UI and `/storage/[id]` contents view
- [ ] **Admin System Settings**
  - [ ] `GET/PATCH /api/admin/settings` for `settings/branding` (`labName`, `clubName`, `logoUrl`, `supportEmail`) and `settings/auth` (`allowedEmailDomains`)
  - [ ] `/admin/settings` UI with audit logging on every configuration change
- [ ] Phase 2 unit & integration tests (profiles, RBAC, catalog unknown-vs-verified states, boxes, settings)

---

## Phase 3: Hybrid Inventory Tracking, Stock Locations, Individual Assets & Transactions
- [ ] **Quantity-Based Stock Locations (`stockLocations`)**
  - [ ] Initial stock verification and stock adjustment endpoints (`POST /api/equipment/[id]/adjust-stock`) maintaining `sum(stockLocations.quantityAvailable) === equipment.availableQty`
  - [ ] Transactional box-to-box stock transfers (`POST /api/storage-boxes/transfer`) supporting multiple equipment types per box and one equipment type across multiple boxes
- [ ] **Individual Asset Tracking (`assets`)**
  - [ ] Create/edit individual assets (`assetTag`, `serialNumber`, `boxId`, `condition`, `status`) via `POST /api/assets` and `PATCH /api/assets/[id]`
  - [ ] Prevent duplicate checkout and enforce asset condition/status transitions
- [ ] **Append-Only Inventory Ledger & Audit Logs**
  - [ ] Append-only `inventoryTransactions` creation inside every stock-changing transaction with server timestamps and snapshots
  - [ ] Admin stock discrepancy correction workflow (`POST /api/admin/discrepancies`) and `/admin/audit-logs` viewer
- [ ] Phase 3 tests (stock math invariants, box transfers, asset uniqueness, discrepancy audit logging)

---

## Phase 4: Equipment Requests, Coordinator Approval, Direct Checkout & Dashboards
- [ ] **Member Equipment Requests (`equipmentRequests`)**
  - [ ] Request form & Zod schema (`equipmentId`, `requestedQty`, `purpose`, `projectName`, `returnPolicy`, `expectedReturnDate`, `remarks`)
  - [ ] `POST /api/requests`, `GET /api/requests`, `POST /api/requests/[id]/cancel` (submitting does NOT reduce inventory)
- [ ] **Coordinator Approval & Issuance**
  - [ ] `POST /api/requests/[id]/reject` (with rejection reason)
  - [ ] Atomic **Approve & Issue** (`POST /api/requests/[id]/approve-issue`) with idempotency key, eligibility/stock/tracking-mode validation, `borrowRecord` creation, stock deduction, `inventoryTransactions`, and `auditLogs`
  - [ ] Direct Coordinator Checkout (`POST /api/borrows/direct-checkout`) without prior member request
- [ ] **Real-Time Dashboards**
  - [ ] Member Dashboard (My Equipment, My Requests, Return Expected, Project Allocations, Borrowing History, prominent "Request Equipment" action)
  - [ ] Coordinator Dashboard with real-time Firestore listeners (`onSnapshot`) for pending requests, active loans, allocations, overdue items, and members holding gear
- [ ] Phase 4 tests (request lifecycle, Approve & Issue atomicity, concurrent checkout race test, direct checkout)

---

## Phase 5: Returns, Partial Returns, Project Allocations, Policy Overrides & Extensions
- [ ] **Return Management**
  - [ ] Member return initiation (`POST /api/borrows/[id]/returns`) creating `pending_verification` without restoring stock
  - [ ] Coordinator physical return verification (`POST /api/borrows/[id]/returns/[returnId]/verify`) handling full, partial, multiple, bulk, damaged, and lost returns
  - [ ] Verify damaged/lost units never restore `availableQty`
- [ ] **Project Allocations & Policy Overrides**
  - [ ] Dedicated Project Allocations tracking (no return deadline, no overdue reminders)
  - [ ] Post-checkout Coordinator override (`PATCH /api/borrows/[id]/policy`) converting `return_expected` <-> `project_allocation` with mandatory reason & audit log
  - [ ] Deadline modification (`PATCH /api/borrows/[id]/deadline`) with reminder schedule recalculation
- [ ] **Extension Requests**
  - [ ] Member extension request (`POST /api/borrows/[id]/extensions`) and Coordinator review (`POST /api/borrows/[id]/extensions/[extId]/review`)
- [ ] Phase 5 tests (partial returns, damaged/lost accounting, policy overrides, extension approval)

---

## Phase 6: Automated Email & SMS Reminders
- [ ] **Phone Verification & Preferences**
  - [ ] Phone verification flow before enabling SMS delivery
  - [ ] Member notification preference toggles (`emailEnabled`, `smsEnabled`, consent timestamp)
- [ ] **Admin Reminder Configuration**
  - [ ] Configurable `settings/reminders` (before-due, due-date, first overdue, repeat interval, max frequency, channel toggles, templates)
  - [ ] Configurable `settings/notifications` (Email provider + India SMS/DLT metadata)
- [ ] **Firebase Cloud Functions v2 (`functions/`)**
  - [ ] Scheduled `evaluateBorrowReminders` job creating idempotent `notifications` documents
  - [ ] `dispatchNotification` trigger + retry sweep with pre-send fresh borrow-state check, transient vs. permanent failure handling, and cancellation when returned or allocated
  - [ ] Resend email adapter & configurable Twilio/India-DLT SMS adapter (graceful degradation if SMS unconfigured)
- [ ] Notification delivery history views (Member & Coordinator)
- [ ] Phase 6 tests (reminder scheduling, duplicate prevention, stopping reminders after return/allocation, pre-send state verification)

---

## Phase 7: Reports, CSV Import/Export, Analytics & QR Codes
- [ ] **CSV Bulk Import & Export**
  - [ ] Downloadable CSV template, column validation, preview UI, duplicate detection, row-level error report, partial-failure safe import, audit logging
  - [ ] Sanitized CSV exports (inventory, borrowed equipment, project allocations, member history, transactions, overdue records)
- [ ] **Reports & Analytics (Recharts)**
  - [ ] Admin & Coordinator analytics dashboards (utilization, overdue trends, damaged/lost, low stock, notification delivery status)
- [ ] **QR Code Support**
  - [ ] QR code generation/labels for storage boxes and individually tracked assets
- [ ] Phase 7 tests (CSV validation, duplicate detection, formula-injection sanitization)

---

## Phase 8: Security Review, Integration Testing, Performance & Deployment
- [ ] Full Firebase Local Emulator Suite integration tests (`auth`, `firestore`, `functions`) & Firestore Security Rules unit tests
- [ ] End-to-end Playwright tests for critical Member, Coordinator, and Admin workflows
- [ ] Rate limiting audit on sensitive endpoints (`auth`, OTP, requests, CSV import/export)
- [ ] Production build optimization, Vercel deployment configuration, and Firebase rules/indexes/functions deployment checklist
