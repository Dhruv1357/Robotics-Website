# Changelog

All notable changes to this project are documented per phase.

## [0.2.0] - Phase 1 (Neon PostgreSQL, Prisma & OIDC Foundation)
- Migrated persistence layer from Firebase/Firestore to Neon PostgreSQL + Prisma ORM (`prisma/schema.prisma`, `prisma/migrations/0001_init/migration.sql`) with database-level `CHECK` constraints and partial unique index locking for serialized active loans.
- Replaced Firebase packages (`firebase`, `firebase-admin`) and config (`firebase.json`, `firestore.rules`, `firestore.indexes.json`) with server-only Prisma client (`src/lib/db/prisma.ts`) and `jose` OIDC/JWT verification.
- Implemented provider-independent OIDC PKCE/JWKS foundation (`src/lib/auth/oidc.ts`, `/api/auth/oidc/login`, `/api/auth/oidc/callback`), DB-backed revocable HTTP-only `__session` cookies (`src/lib/auth/session.ts`), and strictly isolated development-only login (`src/lib/auth/dev-auth.ts`, `/api/auth/dev-login`).
- Removed public `/api/admin/bootstrap` endpoint in favor of the protected one-time CLI bootstrap (`scripts/bootstrap-admin.ts`).
- Configured Docker-compatible `output: "standalone"` in `next.config.ts` and updated `.env.example` with `pwioi.com` as the intended configurable email domain.

## [0.1.0] - Phase 1 Complete (Initial Firebase Prototype)
- Initialized Next.js App Router + TypeScript strict mode + Tailwind CSS v4 + Vitest project structure.
- Added core project documentation (`README.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ROADMAP.md`, `PROJECT_STATE.md`, `DECISIONS.md`).
- Built dark-first responsive application shell (`AppShell`), accessible theme toggle (`Dark` / `Light` / `System`), role-filtered navigation, auth UI, and role-gated route shells.
- Added unit tests for domain validation, RBAC navigation/routes, auth schemas, and HTTP origin/error handling.
