# Robotics Lab — Inventory & Equipment Management System

A modular monolithic web application for managing a college robotics club's equipment catalog, storage boxes, member borrowing, project allocations, returns, and administrative operations.

> **Configurable Branding:** Uses `"Robotics Lab"` as a configurable placeholder until finalized by an administrator in system settings.
> **Empty-Inventory Safe:** Ships with zero fabricated inventory, member, box, or borrowing data.

## Tech Stack

- **Frontend:** Next.js App Router, TypeScript (strict), Tailwind CSS v4, shadcn/ui-style components, Lucide icons, React Hook Form, Zod
- **Backend:** Next.js Route Handlers, Prisma ORM, Neon PostgreSQL
- **Authentication:** Provider-independent OpenID Connect (OIDC PKCE + JWKS), DB-backed HTTP-only `__session` cookies, strictly isolated dev-only auth (`ENABLE_DEV_AUTH=true` in non-production only)
- **Testing:** Vitest

## Quick Start (Local Development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Neon PostgreSQL `DATABASE_URL` (pooled) and `DATABASE_URL_UNPOOLED` (direct — populated automatically by `neon init`), `SESSION_SECRET` (32+ random characters), `ALLOWED_EMAIL_DOMAINS` (intended domain: `pwioi.com`), and college OIDC credentials once confirmed. For local development without OIDC, you may explicitly set `ENABLE_DEV_AUTH=true` in `.env.local` (automatically blocked whenever `NODE_ENV=production`). Never commit `.env.local`.

3. **Apply database migrations & generate Prisma Client**
   ```bash
   npm run db:generate
   npm run db:migrate:deploy
   ```

4. **Provision the first Administrator (CLI-only, one-time self-locking)**
   ```bash
   npm run bootstrap:admin -- --email admin@pwioi.com --domain pwioi.com
   ```

5. **Run development server**
   ```bash
   npm run dev
   ```

## Verification & Database Commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
npm run db:validate
```

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, OIDC/session architecture, state machines, and security model
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Neon PostgreSQL/Prisma models, `CHECK` constraints, and inventory invariants
- [ROADMAP.md](./ROADMAP.md) — Controlled phase-by-phase delivery roadmap
- [PROJECT_STATE.md](./PROJECT_STATE.md) — Current phase status and implemented modules
- [DECISIONS.md](./DECISIONS.md) — Architectural decision log
- [CHANGELOG.md](./CHANGELOG.md) — Phase-by-phase change history
