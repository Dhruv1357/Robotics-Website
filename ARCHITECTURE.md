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
   - `GET /api/auth/oidc/callback` verifies `__oidc_tx`, exchanges the code, validates the ID token signature against the issuer JWKS via `jose`, verifies `nonce`, checks `email_verified` and allowed college email domains (`SystemSetting` `"auth"` / `ALLOWED_EMAIL_DOMAINS`, intended default `pwioi.com`), upserts the `User` (defaulting new accounts to `MEMBER`), and issues an HTTP-only `__session` cookie backed by a SHA-256 hashed `Session` row in PostgreSQL.
2. **Development-Only Auth (Strictly Isolated):**
   - `POST /api/auth/dev-login` is available **only** when `NODE_ENV !== "production"`, `VERCEL_ENV !== "production"`, and `ENABLE_DEV_AUTH === "true"`. It still enforces allowed email domains and assigns `MEMBER` to new accounts.
3. **Session Verification & Revocation:**
   - Protected pages and Route Handlers hash the `__session` cookie and look up the active `Session` + `User` record in PostgreSQL, checking expiry, `revokedAt`, and `User.status === ACTIVE`.
   - `POST /api/auth/logout` revokes the `Session` row immediately and clears the cookie.

## Security & Inventory Consistency Principles

- **Server-Only Database Access:** Prisma Client is guarded against client imports and configured solely via server environment variables (`DATABASE_URL`, `DATABASE_URL_UNPOOLED`).
- **Transactional Integrity & Constraints:** All stock and borrowing mutations execute inside `prisma.$transaction` with `CHECK` constraints (non-negative stock, verified stock conservation, `BorrowingItem` outstanding math), partial unique index locking on active serialized `Asset` loans, idempotency keys, and append-only `InventoryTransaction` / `AuditLog` rows.
- **Unknown vs. Zero Stock:** Equipment created without verified stock defaults to `stockVerified: false` and cannot be checked out; `QUANTITY` tracking uses `StorageLocation` while `INDIVIDUAL` tracking uses `Asset` to prevent duplicate counting.

## State Machines

- **Equipment Requests:** `PENDING` -> `CANCELLED` | `REJECTED` | `EXPIRED` | `APPROVED` -> `FULFILLED` (via Coordinator **Approve & Issue**, which atomically deducts stock and creates a `Borrowing` + `BorrowingItem` records).
- **Borrowings:** `ACTIVE` (`RETURN_EXPECTED`) or `ALLOCATED` (`PROJECT_ALLOCATION`) -> `PARTIALLY_RETURNED` -> `RETURNED` | `CLOSED_WITH_ISSUES`. Coordinators can override return policy post-checkout with a mandatory audit reason.
