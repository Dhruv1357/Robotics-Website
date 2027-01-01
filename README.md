# Robotics Lab — Inventory & Equipment Management System

A modular monolithic web application for managing a college robotics club's equipment catalog, storage boxes, member borrowing, project allocations, returns, and administrative operations.

> **Configurable Branding:** Uses `"Robotics Lab"` as a configurable placeholder until finalized by an administrator in system settings.
> **Empty-Inventory Safe:** Production starts empty; optional synthetic inventory is available only in the isolated localhost test database.

## Tech Stack

- **Frontend:** Next.js App Router, TypeScript (strict), Tailwind CSS v4, shadcn/ui-style components, Lucide icons, React Hook Form, Zod
- **Backend:** Next.js Route Handlers, Prisma ORM, Neon PostgreSQL
- **Authentication:** Provider-independent OpenID Connect (OIDC PKCE + JWKS), DB-backed HTTP-only `__session` cookies, strictly isolated dev-only auth (`ENABLE_DEV_AUTH=true` in non-production only)
- **Testing:** Vitest

## Isolated functional testing before college SSO (macOS)

For testing the **real** dashboard, sidebar, inventory and role permissions without college credentials, use the dedicated local test launcher. It requires Node 22+, installed dependencies and Docker Desktop. It creates a labeled, empty PostgreSQL container/volume bound to `127.0.0.1:55439`, migrates only that database, and provisions three disposable test identities. The Next.js test server binds only to `127.0.0.1:3417` using separate build artifacts.

```bash
npm run dev:test
```

Open **http://127.0.0.1:3417/login** (or use **Open local test sign-in** on the regular localhost:3000 development login page). Enter one of the following emails in the development-only sign-in form, leave the optional fields blank, and click Sign in (Development Only).

| Role | Test email |
|---|---|
| Administrator | `admin@robotics.test` |
| Coordinator | `coordinator@robotics.test` |
| Member | `member@robotics.test` |

No password or real college account is needed for these disposable, loopback-only identities. Sign out to switch roles. The test database retains intentional test changes across restarts; the launcher does not reset roles or erase data. Stop the test server with Ctrl+C when launched in your terminal. On Dhruv's Mac the loopback test app is currently running as a temporary user-session launch job so it remains available after chat turns; stop that job with `launchctl remove org.roboticslab.local-test`. After logout/reboot, start it again with `npm run dev:test`. Optionally stop the database with `npm run dev:test:stop-db` (data preserved).

This is separate from the normal `http://localhost:3000` instance and Neon. Dedicated randomly generated local secrets are stored in ignored `.env.local-test.local`, not the existing `.env.local`. Both connection URLs, allowed email domain, session and OIDC settings are explicitly isolated. Never enter real college accounts or production inventory here, expose the test port remotely, or deploy development sign-in online. The real college OIDC integration and permanent administrator are still required before launch.

## Phase 3 inventory review and demo data (local only)

After running the isolated test server, optionally install the synthetic sample dataset once:

```bash
npm run dev:test:seed-demo
npm run dev:test:check-phase3
```

The seed runner fails closed unless it is using the dedicated loopback-only PostgreSQL database and disposable test environment. It creates 6 sample categories, 6 boxes, 13 equipment types (10 quantity-based and 3 serialized), 7 tagged assets, initial counts, a low-stock condition, a deliberately unknown item, damaged/repair assets and authentic demo audit events via the same domain services. It never overwrites existing sample edits or seeds Neon/production. The integration suite exercises real authenticated HTTP routes against the running local test server, verifies ledger and audit records, and cleans its uniquely named temporary records. Requests, borrowing and returns remain future phases: no fictitious borrowing records are inserted.

Review as Coordinator or Administrator: **Equipment Catalog → Arduino Uno R3 (Demo)** to see or transfer the verified counts, **Digital multimeter (Demo)** to manage individual tags and condition, **Motor driver module (Demo)** for initial physical verification, **Storage Boxes** for whole-box quantity certification, and **Inventory History** for before/after details. Administrator also sees **Audit Logs**; Member can browse equipment and storage but cannot perform mutations or view protected logs. Quantity verification requires the complete count across all locations; corrections are absolute counts, not deltas. Box transfers conserve total verified stock. Individual assets start unverified until a complete physical inventory is confirmed. Issuing, borrowing and project allocation are not enabled by these inventory operations.

**Rollback checkpoint (2027-01-01):** merged Phase 2 is commit `58ed875cb6f80f5890e7612f612d6a723a223d14` (GitHub PR #4; exact same tree as the prior local `edd9089`). Local tags `checkpoint/phase-2-merged-2027-01-01` and `checkpoint/pre-phase-3-2027-01-01` retain both commits. A private PostgreSQL custom-format backup of the pre-Phase-3 isolated test database is kept outside the Git repository on the Mac. A Git revert restores code, not database state; consult Dhruv before restoring any test database or rewriting branches. No schema migration was required for Phase 3.

## Quick Start (Local Development)

1. **Install dependencies (Node.js 22+, verified on 22.19.0)**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   test -f .env.local || cp .env.example .env.local
   ```
   Fill in your Neon PostgreSQL `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct — populated automatically by `neon init`), `SESSION_SECRET` (32+ random characters), `ALLOWED_EMAIL_DOMAINS` (intended domain: `pwioi.com`), and college OIDC credentials once confirmed. The current local environment already has safe authentication defaults; keep `ENABLE_DEV_AUTH=false` unless intentionally using localhost-only disposable development accounts. The flag cannot enable dev login unless `NODE_ENV=development` and `VERCEL_ENV` is not production. Never commit `.env.local` or print connection strings. Prisma CLI scripts and bootstrap load `.env.local` if present, while explicitly exported variables take precedence. Verify both database endpoints match the intended Neon `dev` branch before database operations.

3. **Validate the development database and generate Prisma Client**
   ```bash
   npm run db:migrate:status
   npm run db:generate
   ```
   The existing development branch has `0001_init` applied. Run `npm run db:migrate:deploy` only when a verified development database needs migrations and the operation is authorized. Do not migrate production during development.

4. **Provision the first administrator (only after the real authorized email is confirmed)**
   Confirm the target is the intended development database, validate migration status, keep production credentials out of the development environment, and replace the example with the authorized administrator's actual college email. OIDC identity must be verified by the college provider before real sign-in.
   ```bash
   npm run bootstrap:admin -- --email authorized-admin@pwioi.com --domain pwioi.com --name "Lab Administrator"
   ```
   Only shell/database-authorized operators can run this command; no public bootstrap API exists. A Serializable transaction prevents concurrent duplicate initial Admins, and further attempts are refused when any Admin exists. Do not run this with a fabricated permanent administrator or against production while testing. Temporary test Admins were removed after the Phase 2 smoke test; the real Admin is still pending.

5. **Run development server**
   ```bash
   npm run dev -- --hostname 127.0.0.1
   ```
   For intentionally isolated disposable development sessions only, override `ENABLE_DEV_AUTH=true` for that process. Leave the default false, and never use against a database shared with production. Real college SSO cannot be tested until OIDC issuer/client details and claims are supplied.

## Verification & Database Commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run db:validate
npm run db:migrate:status
```

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, OIDC/session architecture, state machines, and security model
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Neon PostgreSQL/Prisma models, `CHECK` constraints, and inventory invariants
- [ROADMAP.md](./ROADMAP.md) — Controlled phase-by-phase delivery roadmap
- [PROJECT_STATE.md](./PROJECT_STATE.md) — Current phase status and implemented modules
- [DECISIONS.md](./DECISIONS.md) — Architectural decision log
- [CHANGELOG.md](./CHANGELOG.md) — Phase-by-phase change history
