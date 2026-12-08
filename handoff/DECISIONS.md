# Architectural Decisions Log

> Permanent record of architectural, security, and operational decisions for the **Robotics Lab Inventory & Equipment Management System**. Previously finalized decisions are preserved below; any modifications must be recorded as new entries rather than silently overwriting history.

---

## ADR-001: Modular Monolith on Next.js App Router + Firebase
- **Date:** 2026-12-07
- **Context:** The club needs a maintainable full-stack application covering UI, authenticated APIs, transactional database writes, and scheduled background reminders without operational complexity for future student coordinators.
- **Chosen Solution:** Build frontend pages, API Route Handlers, domain services, and repositories in one Next.js App Router TypeScript repository, paired with Firebase Cloud Functions v2 for scheduled automated reminders.
- **Reason:** Avoids microservice deployment and synchronization overhead while preserving clean separation between UI, validation, business logic, data access, and scheduled notifications.
- **Alternatives Considered:** Separate Express/Fastify backend service; multi-service microservices architecture.
- **Consequences:** Single Next.js deployment on Vercel plus a focused `functions/` workspace on Firebase; strict server-only module boundaries (`src/services`, `src/lib/firebase/admin.ts`) must be maintained.

---

## ADR-002: HTTP-Only Session Cookies via Firebase Admin SDK
- **Date:** 2026-12-07
- **Context:** Next.js Server Components and Route Handlers require reliable server-side authentication and revocation enforcement without exposing sensitive credentials or flashing protected UI on load.
- **Chosen Solution:** Exchange Firebase Client ID tokens at `POST /api/auth/session` (and `/api/auth/register`) for server-verified HTTP-only, `SameSite=Lax`, secure `__session` cookies minted via `adminAuth.createSessionCookie()`, verified on every server request with revocation checking.
- **Reason:** Enables secure SSR route protection, centralizes domain and suspension checks on the server, and prevents client-side token theft via XSS.
- **Alternatives Considered:** Client-only Firebase Auth tokens passed in `Authorization` headers; NextAuth custom JWT wrapper.
- **Consequences:** Requires `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, and `FIREBASE_PRIVATE_KEY` on the Next.js server and same-origin protection (`assertSameOrigin`) on auth mutation endpoints.

---

## ADR-003: Server-Only Writes for Inventory, Borrowing & Governance Collections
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
