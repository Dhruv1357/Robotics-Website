# Architectural Decisions Log

> Permanent record of architectural, security, and operational decisions for the **Robotics Lab Inventory & Equipment Management System**. Previously finalized decisions are preserved below; any modifications must be recorded as new entries rather than silently overwriting history.

---

## ADR-001: Modular Monolith on Next.js App Router + Firebase
- **Status:** Superseded by `ADR-010` (2026-12-17)
- **Date:** 2026-12-07
- **Context:** The club needs a maintainable full-stack application covering UI, authenticated APIs, transactional database writes, and scheduled background reminders without operational complexity for future student coordinators.
- **Chosen Solution:** Build frontend pages, API Route Handlers, domain services, and repositories in one Next.js App Router TypeScript repository, paired with Firebase Cloud Functions v2 for scheduled automated reminders.
- **Reason:** Avoids microservice deployment and synchronization overhead while preserving clean separation between UI, validation, business logic, data access, and scheduled notifications.
- **Alternatives Considered:** Separate Express/Fastify backend service; multi-service microservices architecture.
- **Consequences:** Single Next.js deployment on Vercel plus a focused `functions/` workspace on Firebase; strict server-only module boundaries (`src/services`, `src/lib/firebase/admin.ts`) must be maintained.

---

## ADR-002: HTTP-Only Session Cookies via Firebase Admin SDK
- **Status:** Superseded by `ADR-011` (2026-12-17)
- **Date:** 2026-12-07
- **Context:** Next.js Server Components and Route Handlers require reliable server-side authentication and revocation enforcement without exposing sensitive credentials or flashing protected UI on load.
- **Chosen Solution:** Exchange Firebase Client ID tokens at `POST /api/auth/session` (and `/api/auth/register`) for server-verified HTTP-only, `SameSite=Lax`, secure `__session` cookies minted via `adminAuth.createSessionCookie()`, verified on every server request with revocation checking.
- **Reason:** Enables secure SSR route protection, centralizes domain and suspension checks on the server, and prevents client-side token theft via XSS.
- **Alternatives Considered:** Client-only Firebase Auth tokens passed in `Authorization` headers; NextAuth custom JWT wrapper.
- **Consequences:** Requires `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` on the Next.js server and same-origin protection (`assertSameOrigin`) on auth mutation endpoints.

---

## ADR-003: Server-Only Writes for Inventory, Borrowing & Governance Collections
- **Status:** Superseded by `ADR-010` & `ADR-013` (2026-12-17)
- **Date:** 2026-12-07
- **Context:** Equipment quantities, asset statuses, borrow records, roles, and audit logs must be immune to client tampering, race conditions, and partial updates.
- **Chosen Solution:** Deny all client writes (`allow write: if false`) in `firestore.rules` across operational and governance collections (`users`, `equipment`, `categories`, `storageBoxes`, `stockLocations`, `assets`, `equipmentRequests`, `borrowRecords`, `inventoryTransactions`, `notifications`, `auditLogs`, `settings`). Execute all mutations strictly through Next.js Route Handlers using Firebase Admin SDK transactions and idempotency keys.
- **Reason:** Guarantees atomic multi-document invariants (e.g., updating `equipment`, `stockLocations`/`assets`, `borrowRecords`, and `inventoryTransactions` together) and prevents unauthorized role escalation or negative stock.
- **Alternatives Considered:** Client-side Firestore writes validated solely in Firestore Security Rules.
- **Consequences:** Clients still use scoped read-only Firestore listeners (`onSnapshot`) for real-time dashboards, while every write passes through Zod-validated server endpoints.

---

## ADR-004: Explicit Unknown vs. Zero Verified Stock State
- **Date:** 2026-12-07
- **Context:** Real equipment quantities and storage box numbers are currently unavailable and will be entered later via the Admin Dashboard.
- **Chosen Solution:** Track `stockVerified: boolean` on `equipment` documents (and `'unverified'` status on `assets`). Newly created catalog items without verified counts default to `stockVerified: false` and are blocked from checkout.
- **Reason:** Prevents unknown catalog entries from being misrepresented as `0` verified stock or accidentally issued before physical verification.
- **Alternatives Considered:** Initializing unknown items with `availableQty: 0` without a verification flag.
- **Consequences:** UI displays "Unverified / Unknown" badges rather than `0 available`, and checkout/Approve & Issue services must explicitly reject items where `stockVerified !== true`.

---

## ADR-005: Self-Locking First-Admin Bootstrap & Fail-Closed Domain Policy
- **Status:** Superseded by `ADR-012` (2026-12-17)
- **Date:** 2026-12-07
- **Context:** The first administrator must be provisioned securely with zero hardcoded admin credentials or hardcoded college email domains in source code.
- **Chosen Solution:** Provide both a CLI script (`npm run bootstrap:admin`) and an env-secret-gated endpoint (`POST /api/admin/bootstrap`) that executes inside a Firestore transaction and permanently locks (`409 Conflict`) once one `admin` document exists. Self-registration fails closed (`403 Forbidden`) until at least one allowed email domain is configured in `settings/auth` (or `ALLOWED_EMAIL_DOMAINS`).
- **Reason:** Eliminates hardcoded backdoors and ensures unauthorized public email domains cannot sign up before an admin configures the club's domain.
- **Alternatives Considered:** Hardcoding an initial admin email or default college domain in source code.
- **Consequences:** Deployment requires creating/verifying the first Firebase Auth user and running the bootstrap script or endpoint once before members register.

---

## ADR-006: Hybrid Tracking (Quantity Locations vs. Individual Assets)
- **Date:** 2026-12-07
- **Context:** The lab manages both bulk components (resistors, jumper wires, sensors, microcontrollers) and high-value serialized equipment (drones, instruments, controllers).
- **Chosen Solution:** Support `trackingMode: 'quantity' | 'individual'` per equipment type. Quantity items track counts per box in `stockLocations/{equipmentId}_{boxId}` (`sum === equipment.availableQty`); individual items track each physical unit in `assets/{assetId}` with unique `assetTag`, condition, and `currentBorrowRecordId`.
- **Reason:** Prevents duplicate checkout of serialized gear without forcing barcode/asset overhead on bulk consumables.
- **Alternatives Considered:** Treating every resistor/wire as an individual asset, or tracking everything purely by aggregate quantity.
- **Consequences:** `trackingMode` becomes immutable once transactions exist on an equipment type; checkout and return flows branch cleanly on `trackingMode`.

---

## ADR-007: Return-Expected vs. Non-Returnable Project Allocation & Notification Safety
- **Status:** Partially Superseded — Return-policy separation remains active; Firebase Cloud Functions v2 reminder runtime superseded for deferred Phase 6 evaluation under Neon PostgreSQL (`ADR-010`).
- **Date:** 2026-12-07
- **Context:** Members either borrow equipment temporarily or receive components permanently/semi-permanently for robotics projects, and coordinators must be able to override policies post-checkout.
- **Chosen Solution:** Store both flows in `borrowRecords` keyed by `returnPolicy: 'return_expected' | 'project_allocation'`, tracking separate `borrowedQty` and `projectAllocatedQty` buckets on `equipment`. Overdue reminders run via Scheduled Firebase Cloud Functions v2 using deterministic idempotency keys, a `reminderScheduleVersion` counter, and a mandatory pre-send re-read of `borrowRecords` to cancel or update stale reminders. Email (Resend) and SMS (Twilio / India DLT-ready adapter) operate independently.
- **Reason:** Prevents false overdue alerts on project allocations and eliminates duplicate or post-return reminders under retries.
- **Alternatives Considered:** Browser/frontend reminder timers; separate collections for borrows vs. allocations (which complicates post-checkout policy overrides).
- **Consequences:** Coordinator policy overrides (`return_expected` <-> `project_allocation`) atomically shift stock buckets, increment `reminderScheduleVersion`, cancel obsolete pending notifications, and write audit records.

---

## ADR-008: Permanent Project Root & Local Git Continuity Policy
- **Date:** 2026-12-07
- **Context:** Phase 1 was initially created in `/Users/macair/Downloads/Robotics Website/` and physically moved by the user to `/Users/macair/Desktop/Robotics Website/`.
- **Chosen Solution:** `/Users/macair/Desktop/Robotics Website/` is the permanent, exclusive root directory for all source code, documentation, tracking files (`PROJECT_TODO.md`, `PROJECT_PROGRESS.md`, `DECISIONS.md`), tests, and local Git history. All completed logical units of work must be verified and committed locally using conventional commits without pushing unless explicitly instructed.
- **Reason:** Establishes a single source of truth across sessions and external progress reviews.
- **Alternatives Considered:** Continuing development in the Downloads folder.
- **Consequences:** The Downloads directory must never be referenced, modified, or initialized with Git. Antigravity must operate inside `/Users/macair/Desktop/Robotics Website/`.

---

## ADR-009: Centralized Handoff Folder Synchronization Policy
- **Date:** 2026-12-08
- **Context:** External project reviews and cross-session continuity require uploading the five core tracking documents (`PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`) together without searching the project root or risking stale copies.
- **Chosen Solution:** Maintain a centralized `/Users/macair/Desktop/Robotics Website/handoff/` folder tracked in Git (never added to `.gitignore`) holding synchronized copies of the five core tracking documents. Root-level files remain the single authoritative source of truth; whenever any of those five root files is updated, its corresponding copy inside `handoff/` must be synchronized immediately and verified for exact parity (`cmp` or SHA-256) before concluding the session.
- **Reason:** Provides a single ready-to-upload directory for continuity and review while preventing split-brain edits between root documents and handoff copies.
- **Alternatives Considered:** Moving the five files into `handoff/` (breaks root discoverability and tooling conventions) or generating handoff copies manually only when requested (risks stale review bundles).
- **Consequences:** All edits to tracking docs happen in the project root first, followed by synchronizing `handoff/` at the end of every session or documentation commit.

---

## ADR-010: Neon PostgreSQL + Prisma ORM Modular Monolith (Docker-Compatible)
- **Date:** 2026-12-17
- **Context:** The project migrated away from Firebase/Firestore to a relational PostgreSQL architecture hosted on Neon, with hosting-agnostic Docker compatibility and strong transactional guarantees.
- **Chosen Solution:** Use Next.js App Router + TypeScript strict mode + Prisma ORM (`@prisma/client` / `prisma`) backed by Neon PostgreSQL (`DATABASE_URL` pooled runtime + `DATABASE_URL_UNPOOLED` direct migrations), configured with `output: "standalone"` in `next.config.ts` and zero Firebase or hosting-vendor lock-in.
- **Reason:** Relational foreign keys, SQL `CHECK` constraints, row-level locking, and ACID transactions provide stronger inventory/borrowing invariants than document rules, while Prisma migrations and standard Node standalone output keep deployment portable across Docker, VPS, or serverless platforms.
- **Alternatives Considered:** Retaining Cloud Firestore (`ADR-001` / `ADR-003`); raw SQL without an ORM.
- **Consequences:** All Firebase SDK packages (`firebase`, `firebase-admin`) and `firebase.json` / `firestore.rules` / `firestore.indexes.json` were removed. All database access stays strictly server-side (`src/lib/db/prisma.ts`, `src/services/`).

---

## ADR-011: Provider-Independent OIDC Auth, DB-Backed Sessions & Isolated Dev Auth
- **Date:** 2026-12-17
- **Context:** The college's production OAuth/OIDC provider is not yet confirmed, so authentication must not assume Google or Microsoft while still enforcing verified identity, HTTP-only sessions, and safe local development.
- **Chosen Solution:** Implement standard OpenID Connect Authorization Code + PKCE (S256) with OIDC discovery (`.well-known/openid-configuration`), `state`/`nonce` validation via signed ephemeral `__oidc_tx` cookies (`jose`), and JWKS ID-token verification (`src/lib/auth/oidc.ts`). Store opaque session tokens as SHA-256 hashes in PostgreSQL (`Session`) behind HTTP-only `SameSite=Lax` `__session` cookies (`src/lib/auth/session.ts`). Isolate development login (`src/lib/auth/dev-auth.ts` + `POST /api/auth/dev-login`) so it functions only when `NODE_ENV !== "production"`, `VERCEL_ENV !== "production"`, and `ENABLE_DEV_AUTH === "true"`.
- **Reason:** Allows seamless binding to any college OIDC provider once confirmed without rewriting session or RBAC layers, supports instant server-side session revocation, and prevents dev auth from ever activating in production.
- **Alternatives Considered:** Hardcoding Google/Microsoft OAuth or NextAuth vendor adapters; client-only JWT sessions without DB revocation.
- **Consequences:** Application roles (`MEMBER`, `COORDINATOR`, `ADMIN`) remain stored in PostgreSQL and decoupled from the identity provider.

---

## ADR-012: Protected CLI-Only First-Admin Bootstrap & Configurable `pwioi.com` Domain Policy
- **Date:** 2026-12-17
- **Context:** Exposing a public HTTP bootstrap endpoint increases attack surface compared to a protected one-time administrative CLI command. Meanwhile, `pwioi.com` is the intended college email domain and must remain configurable.
- **Chosen Solution:** Remove the public `POST /api/admin/bootstrap` endpoint and provision the first administrator strictly via the transactional CLI script `npm run bootstrap:admin` (`scripts/bootstrap-admin.ts`), which locks permanently once any `ADMIN` user exists. Store allowed college email domains in `SystemSetting` (`key: "auth"`) with `ALLOWED_EMAIL_DOMAINS="pwioi.com"` as the `.env.example` default fallback while retaining fail-closed rejection when empty.
- **Reason:** Eliminates unauthenticated HTTP bootstrap exposure while preserving deterministic one-time setup and audit logging (`AuditLog`).
- **Alternatives Considered:** Keeping `POST /api/admin/bootstrap` behind a shared header secret (`ADR-005`).
- **Consequences:** First-admin provisioning requires server/shell access with `DATABASE_URL` configured.

---

## ADR-013: Relational Inventory Invariants & Anti-Duplicate Asset Locking
- **Date:** 2026-12-17
- **Context:** Hybrid quantity-based and individual-asset tracking can suffer from duplicate stock counting (counting serialized units in both `StorageLocation` and `Asset`) or concurrent double-checkout races.
- **Chosen Solution:** Enforce strict tracking-type separation (`QUANTITY` items use `StorageLocation` per `(equipmentId, storageBoxId)`; `INDIVIDUAL` items use `Asset` rows and never `StorageLocation` counts), keep `Equipment.stockVerified` (`false` by default) and `StorageBox.quantityVerificationStatus` (`UNVERIFIED` by default) distinct from zero stock, and enforce SQL `CHECK` constraints plus a partial unique index `BorrowingItem_active_asset_unique_idx` (`WHERE "assetId" IS NOT NULL AND "outstandingQuantity" > 0`) in `prisma/migrations/0001_init/migration.sql`.
- **Reason:** Database-level constraints guarantee non-negative stock, exact `BorrowingItem` accounting (`outstandingQuantity = quantityIssued - quantityReturned - quantityDamaged - quantityLost`), and mathematical prevention of concurrent duplicate asset checkouts.
- **Alternatives Considered:** Application-only validation checks without SQL `CHECK` constraints or partial unique indexes.
- **Consequences:** All stock-mutating services in Phases 3–5 must operate inside `prisma.$transaction` and maintain `Equipment` summary counters atomically alongside `StorageLocation` / `Asset` rows.

---

## ADR-014: Multi-Provider Email Delivery Architecture (Resend Primary, Brevo Fallback)
- **Status:** Accepted (Deferred for Implementation — Future Notifications Phase; NOT implemented in Phase 2)
- **Date:** 2026-12-29
- **Context:** In the future Notifications phase (Phase 6), automated emails (overdue reminders, request/return updates, and administrative alerts) must be reliable, cost-effective (supporting free or low-cost tiers), and resilient to single-provider outages, quota exhaustion, or rate limits without locking notification business logic to one vendor. Previously `ADR-007` referenced only Resend as a single email adapter.
- **Chosen Solution:** Adopt a **provider-independent, multi-provider email delivery architecture**:
  1. **Provider-Independent Interface:** Define a canonical email service interface (e.g., `EmailProvider` / `EmailMessage` / `EmailSendResult`) decoupling notification business logic and reminder scheduling from vendor SDKs and APIs.
  2. **Separate Provider Adapters:** Implement each provider in an isolated adapter module:
     - **Primary provider:** **Resend**
     - **Fallback provider:** **Brevo** (formerly Sendinblue)
     - **Future providers:** Additional adapters (e.g., Postmark, SES, SMTP) can be registered without modifying notification business logic.
  3. **Configurable Priority & Failover:** Order providers and failover rules via server-side configuration (e.g., `EMAIL_PROVIDER_ORDER=resend,brevo`), allowing priority changes, disabling a provider, or adding new providers without code rewrites in callers.
  4. **Error Classification Before Retry/Failover:** Classify every provider response into normalized error categories before deciding whether to retry, switch providers, or stop:
     - *Failover / Retryable:* authentication/configuration failures on a single provider (alerting admins and failing over to a healthy secondary provider where valid), rate limits (`429`), temporary server errors (`5xx`), network timeouts, and provider outages.
     - *Permanent Non-Retryable:* invalid recipient address, suppressed/bounced recipient, malformed payload, or policy/content rejections — **must NOT be retried through another provider**.
  5. **Idempotency & Duplicate Prevention:** Attach deterministic idempotency keys per logical notification event and persist delivery state (`PENDING`, `SENT`, `FAILED_RETRYABLE`, `FAILED_PERMANENT`, `SUPPRESSED`) before/after dispatch so retries or failovers never send duplicate emails.
  6. **Provider-Specific Delivery Logs:** Record per-attempt delivery logs including provider name, provider message ID, classified error category, sanitized failure message, HTTP status, attempt number, and timestamps (without logging secrets or unnecessary PII).
  7. **Secret Hygiene:** Store all API keys strictly in server-side environment variables (e.g., `RESEND_API_KEY`, `BREVO_API_KEY`); never expose keys to browser/client bundles or commit them to Git.
  8. **Configurable Quotas & Restrictions:** Keep per-provider daily/monthly quotas, rate limits, sender-domain requirements, and free/low-cost tier constraints configurable so failover triggers predictably before exhausting quotas.
- **Reason:** Eliminates single-vendor lock-in, protects critical lab notifications during outages or free-tier quota limits, prevents duplicate emails or wasted retries on invalid recipients, and preserves low operating cost for a student robotics club.
- **Alternatives Considered:** Single-provider coupling to Resend only; direct SMTP coupling inside reminder handlers; retrying all errors blindly across providers (causes duplicate deliveries and reputation damage on bounced recipients).
- **Consequences:** No email SDKs, adapters, or sending logic are implemented during Phase 2. Implementation begins only when the future Notifications phase (Phase 6) is explicitly approved. `ADR-007`'s return-policy separation remains unchanged; its Resend-only email note is extended by this ADR.

---

## ADR-015: Updated Permanent Project Root (`~/Projects/Robotics Website/`)
- **Status:** Accepted (Updates path recorded in `ADR-008`, preserving `ADR-008` history)
- **Date:** 2026-12-29
- **Context:** After initial Phase 1 setup documented in `ADR-008` (`/Users/macair/Desktop/Robotics Website/`), the repository was moved locally by the user to `/Users/macair/Projects/Robotics Website/`.
- **Chosen Solution:** `/Users/macair/Projects/Robotics Website/` (`~/Projects/Robotics Website/`) is now the permanent, exclusive working root for source code, documentation, tracking files, tests, `handoff/`, and local Git history.
- **Reason:** Keeps path documentation accurate while preserving the original `ADR-008` entry intact for auditability.
- **Alternatives Considered:** Overwriting `ADR-008` in place (rejected per append-only ADR policy).
- **Consequences:** All future sessions and commands operate solely inside `/Users/macair/Projects/Robotics Website/`.

---

## ADR-016: Mandatory Verified Identity and Serializable First-Admin Provisioning
- **Status:** Accepted during Phase 2 stabilization; live college OIDC integration still pending provider confirmation.
- **Date:** 2026-12-30
- **Context:** The previous Phase 2 verification did not execute authenticated HTTP CRUD via Prisma. The bootstrap read-before-write check used default transaction isolation, OIDC discovery/expiry and userinfo binding needed stricter validation, and the UI exposed a verification toggle even though protected sessions require verified email.
- **Chosen Solution:** Use a Serializable first-admin transaction (one successful concurrent provisioning; subsequent attempts fail); require exactly `NODE_ENV=development` and `ENABLE_DEV_AUTH=true` with non-production `VERCEL_ENV` for dev login. Require verified email for all sign-ins, reject conflicting OIDC subject/email bindings, bind preprovisioned accounts conditionally, pin discovery issuer to the configured issuer, require ID-token expiry/subject/nonce, and accept userinfo verification only for the same subject/email. A saved empty allowed domain list or a failed database policy read fails closed for non-admin sign-ins. Never disable mandatory email verification via settings. No schema changes or provider-specific credentials introduced.
- **Reason:** Prevent duplicate first-admin provisioning, accidental development auth exposure, ambiguous identity linking, and fail-open policy behavior while keeping provider independence and the existing architecture.
- **Verification:** Two concurrent CLI provisioning attempts yielded exactly one Admin; subsequent provisioning was refused. 62 live Phase 2 HTTP/database assertions passed against verified Neon `dev` `br-noisy-glade-bijuncis`; temporary records cleaned. Mock provider regression tests and the built standalone production server's 403 dev-login response passed.
- **Consequences:** College OIDC issuer/client/credential and identity claims must still be confirmed. Real first-admin setup is deferred until authorized; local env secret and safe defaults remain Git-ignored. Work on `Dhruv` and do not push without explicit approval. This extends ADR-011 and ADR-012 without removing their history.


---

## ADR-017: Inventory integrity, physical verification and local-only demo fixtures
- **Date:** 2027-01-01
- **Context:** Dhruv approved Phase 3 and requested realistic mock data plus a rollback checkpoint before changes.
- **Chosen solution:** Preserve merged Phase 2 at `58ed875` and prior identical code at `edd9089` using local tags. Private custom-format archive of isolated PostgreSQL outside Git. All stock/asset writes use existing schema and Serializable Prisma transaction, expected counts/versions, bounded retry and unique idempotency key; append-only inventory history and actor audit written within the transaction. Bulk count verification requires all locations; box transfers conserve totals; corrections set absolute physical counts. Explicit box certification is invalidated on quantity changes. Individual assets start UNVERIFIED until complete physical verification, use uppercase normalized tags/serial IDs, count non-retired verified statuses separately, prevent issued/allocated changes until borrowing workflow, and retain retired records. No public destructive stock/log APIs. Administrator/Coordinator mutate, Member reads catalog/boxes, inventory ledger Coordinator+, audit Administrative only.
- **Demo isolation:** The optional seed command reuses actual services and fails closed unless all dedicated local test environment/DB constraints hold; names marked Demo, no mocked borrowing records, no production/Neon writes; completed seed never overwrites prior changes.
- **Consequences:** Code rollback uses recorded commits; database restore is independent and requires explicit authorization. Phase 4 must integrate the same invariants, including distinct issued/project allocation accounting, without bypassing the stock and asset checks.
