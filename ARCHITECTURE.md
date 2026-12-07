# System Architecture

## Architectural Style

The Robotics Lab Management System is built as a **Modular Monolith** using Next.js App Router:

- **UI Layer (`src/app`, `src/components`)**: Dark-first responsive interface (with optional light mode), role-aware navigation, React Hook Form + Zod client validation, and real-time read-only Firestore listeners in later phases.
- **API Route Handlers (`src/app/api`)**: Authenticated HTTP endpoints enforcing session verification, RBAC guards (`member`, `coordinator`, `admin`), and Zod payload validation.
- **Domain Services (`src/services`)**: Server-only transactional business logic (auth, inventory, storage, requests, borrowing, returns, audit).
- **Repositories & Libraries (`src/repositories`, `src/lib`)**: Typed Firestore Admin SDK access, Firebase Client SDK, RBAC helpers, error types, and rate limiting.
- **Scheduled Cloud Functions (`functions/`)**: Phase 6 scheduled reminder evaluator and idempotent notification dispatcher.

## Authentication & Session Flow

1. Client signs in via Firebase Auth (Email/Password or Google OAuth).
2. Client exchanges the Firebase ID token at `POST /api/auth/session` (or registers via `POST /api/auth/register`).
3. Server verifies the ID token via Firebase Admin SDK, confirms `email_verified === true`, and checks the email domain against Firestore `settings/auth.allowedEmailDomains` (with optional `ALLOWED_EMAIL_DOMAINS` env fallback prior to initial setup).
4. Server creates or updates `users/{uid}` (defaulting new accounts to `role: 'member'`), syncs custom claims, and sets an HTTP-only, `SameSite=Lax`, secure `__session` cookie.
5. Protected pages and Route Handlers verify `__session` server-side using `adminAuth.verifySessionCookie(cookie, true)` and resolve live role/status from Firestore.

## Security & Inventory Consistency Principles

- **Default-Deny Firestore Rules (`firestore.rules`):** All operational collections (`equipment`, `categories`, `storageBoxes`, `stockLocations`, `assets`, `equipmentRequests`, `borrowRecords`, `inventoryTransactions`, `auditLogs`, `settings`) block all client writes (`allow write: if false`).
- **Transactional Integrity:** All stock changes execute inside server-side Firestore transactions with idempotency keys and append-only `inventoryTransactions` / `auditLogs` entries.
- **Unknown vs. Zero Stock:** Equipment created without verified stock or box assignment has `stockVerified: false` and cannot be checked out.

## State Machines

- **Equipment Requests:** `pending` -> `cancelled` | `rejected` | `expired` | `approved` -> `fulfilled` (via Coordinator **Approve & Issue**, which atomically deducts stock and creates a `borrowRecord`).
- **Borrow Records:** `active` (`return_expected`) or `allocated` (`project_allocation`) -> `partially_returned` -> `returned` | `closed_with_issues`. Coordinators can override return policy post-checkout with a mandatory audit reason.
