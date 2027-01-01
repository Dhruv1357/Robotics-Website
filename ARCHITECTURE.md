# System Architecture

## Architectural Style

The Robotics Lab Inventory & Equipment Management System is built as a **Modular Monolith** using Next.js App Router, Prisma ORM, and Neon PostgreSQL (Docker-compatible via `output: "standalone"`):

- **UI Layer (`src/app`, `src/components`)**: Dark-first responsive interface (with optional light/system toggle), role-aware navigation, React Hook Form + Zod client validation, and Server Components reading via server services.
- **API Route Handlers (`src/app/api`)**: Authenticated HTTP endpoints enforcing session verification, same-origin checks (`assertSameOrigin`), RBAC guards (`member`, `coordinator`, `admin`), and Zod payload validation.
- **Domain Services (`src/services`)**: Server-only transactional business logic using `prisma.$transaction` (auth, inventory, storage, requests, borrowing, returns, audit).
- **Database & Auth Libraries (`src/lib/db`, `src/lib/auth`)**: Server-only Prisma Client singleton (`src/lib/db/prisma.ts`), provider-independent OIDC module (`src/lib/auth/oidc.ts`), DB-backed HTTP-only session management (`src/lib/auth/session.ts`), strictly isolated dev-only auth adapter (`src/lib/auth/dev-auth.ts`), RBAC helpers, and domain validation.

## Authentication & Session Flow

1. **Production SSO (Provider-Independent OIDC):**
   - `GET /api/auth/oidc/login` discovers `.well-known/openid-configuration` from `OIDC_ISSUER`, generates PKCE (`S256`), `state`, and `nonce`, signs them in an HTTP-only `__oidc_tx` cookie, and redirects to the college OIDC provider.
   - `GET /api/auth/oidc/callback` verifies `__oidc_tx`, exchanges the code, validates the ID token signature, exact configured issuer, audience, mandatory expiry, subject and `nonce` against the issuer JWKS via `jose`, requires verified email and matching OIDC subject/email binding, checks allowed college email domains (`SystemSetting` `"auth"` / `ALLOWED_EMAIL_DOMAINS`, intended default `pwioi.com`), upserts the `User` (defaulting new accounts to `MEMBER`), and issues an HTTP-only `__session` cookie backed by a SHA-256 hashed `Session` row in PostgreSQL.
2. **Development-Only Auth (Strictly Isolated):**
   - `POST /api/auth/dev-login` is available **only** when `NODE_ENV === "development"`, `VERCEL_ENV !== "production"`, and `ENABLE_DEV_AUTH === "true"`. Keep it disabled by default and bind a test server to localhost. It still enforces allowed email domains and assigns `MEMBER` to new accounts.
3. **Session Verification & Revocation:**
   - Protected pages and Route Handlers hash the `__session` cookie and look up the active `Session` + `User` record in PostgreSQL, checking expiry, `revokedAt`, and `User.status === ACTIVE`.
   - `POST /api/auth/logout` revokes the `Session` row immediately and clears the cookie.

## Authentication Readiness (Phase 2 Stabilization — ADR-016)
- First-admin CLI is not exposed by HTTP and uses Serializable isolation, refusing repeat/concurrent attempts once provisioned. Run only with a verified target database and authorized administrator email.
- Discovery metadata issuer must exactly match the configured issuer. ID-token expiry is required, and userinfo must match the token subject and the email for which verification is asserted. Accounts with an existing OIDC subject may not be silently rebound.
- Verified email cannot be disabled. Empty saved allowed-domain lists and database policy-read failures reject non-admin login; initial environment defaults apply only when no saved policy exists.
- Local Prisma/Neon dev connections and real HTTP CRUD were verified on 2026-12-30; college OIDC provider configuration and real administrator provisioning remain pending.

## Security & Inventory Consistency Principles

- **Server-Only Database Access:** Prisma Client is guarded against client imports and configured solely via server environment variables (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`).
- **Transactional Integrity & Constraints:** All stock and borrowing mutations execute inside `prisma.$transaction` with `CHECK` constraints (non-negative stock, verified stock conservation, `BorrowingItem` outstanding math), partial unique index locking on active serialized `Asset` loans, idempotency keys, and append-only `InventoryTransaction` / `AuditLog` rows.
- **Unknown vs. Zero Stock:** Equipment created without verified stock defaults to `stockVerified: false` and cannot be checked out; `QUANTITY` tracking uses `StorageLocation` while `INDIVIDUAL` tracking uses `Asset` to prevent duplicate counting.

## State Machines

- **Equipment Requests:** `PENDING` -> `CANCELLED` | `REJECTED` | `EXPIRED` | `APPROVED` -> `FULFILLED` (via Coordinator **Approve & Issue**, which atomically deducts stock and creates a `Borrowing` + `BorrowingItem` records).
- **Borrowings:** `ACTIVE` (`RETURN_EXPECTED`) or `ALLOCATED` (`PROJECT_ALLOCATION`) -> `PARTIALLY_RETURNED` -> `RETURNED` | `CLOSED_WITH_ISSUES`. Coordinators can override return policy post-checkout with a mandatory audit reason.

## Future Email Delivery Architecture (Phase 6 — Planned, Not Implemented)

For the deferred Notifications phase, automated email delivery will follow `ADR-014` as a **provider-independent, multi-provider architecture** (no email code is implemented in Phase 2):

- **Abstraction & Adapters:** Notification business logic depends solely on a provider-independent email service interface. Separate adapter modules encapsulate each vendor:
  - **Primary Provider:** Resend
  - **Fallback Provider:** Brevo (formerly Sendinblue)
  - **Extensible:** Additional providers can be added by implementing the interface and registering the adapter without rewriting notification logic.
- **Configurable Priority, Failover & Quotas:** Provider ordering, enable/disable flags, and free/low-cost tier quotas and restrictions are driven by server-side configuration.
- **Error Classification Policy:** Responses are normalized before retrying or switching providers:
  - *Switch/Retry:* Provider authentication/configuration errors (with admin alerting), rate limits (`429`), temporary server errors (`5xx`), timeouts, and outages.
  - *Do Not Fail Over:* Permanent recipient or content errors (invalid/bounced/suppressed addresses, malformed payloads, policy rejections) stop immediately and are never retried through another provider.
- **Idempotency & Delivery Tracking:** Deterministic idempotency keys and database-backed delivery state prevent duplicate emails during retries or failover, while per-attempt, provider-specific delivery logs capture provider name, message ID, error classification, sanitized failure details, and timestamps.
- **Secret Handling:** All provider API keys stay strictly in server-side environment variables and are never exposed to the browser or committed to Git.


## Phase 3 inventory and audit boundary
- `stock.service` validates complete quantity verification, absolute location corrections and box transfers; `stock-plan` reconciles location sums and conservation before/after each transaction. `asset.service` manages physical serialized asset registration, verification, condition/status and placement. `box-verification.service` certifies whole-box bulk counts and count changes invalidate certification. No schema migration required.
- Each stock/asset mutation and its immutable ledger/audit event commit together in Serializable PostgreSQL transactions, with expected-state conflict rejection and actor-scoped idempotency. History readers are coordinator+, audit reader is admin-only. Lost/retired/unavailable units are excluded from available stock, and issued/allocated status remains reserved for Phase 4.
- Test-only seed and live HTTP regression commands enforce the dedicated localhost PostgreSQL/role guard; production remains empty until real data is entered.
