# Changelog

All notable changes to this project are documented per phase.

## [0.1.0] - Phase 1 Complete
- Initialized Next.js App Router + TypeScript strict mode + Tailwind CSS v4 + Vitest project structure.
- Added Firebase configuration (`firebase.json`, `firestore.rules`, `firestore.indexes.json`) and `.env.example`.
- Added core project documentation (`README.md`, `ARCHITECTURE.md`, `DATABASE_SCHEMA.md`, `ROADMAP.md`, `PROJECT_STATE.md`, `DECISIONS.md`).
- Implemented server-only Firebase Admin SDK singleton, Firebase Web SDK client wrapper, Zod schemas, college email domain fail-closed validation, HTTP-only session cookie endpoints (`/api/auth/session`, `/api/auth/register`, `/api/auth/logout`, `/api/auth/me`), and self-locking first-admin bootstrap (`/api/admin/bootstrap` and `scripts/bootstrap-admin.ts`).
- Built dark-first responsive application shell (`AppShell`), accessible theme toggle (`Dark` / `Light` / `System`), role-filtered navigation, auth UI (`/login`, `/register`, `/verify-email`), and role-gated route shells.
- Added unit tests for domain validation, RBAC navigation/routes, auth Zod schemas, and HTTP origin/error handling.
