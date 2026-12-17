# Project State

- **Active Phase:** Phase 1 Complete (Neon Linked & Foundation Verified; awaiting user approval to begin Phase 2)
- **Phase 1 Status:** Complete & Verified (Linked to Neon project `curly-hat-22770908` / `org-restless-sky-97821215`; live Neon connectivity verified via `prisma migrate status`; `0001_init` ready to deploy)
- **Project Root:** `/Users/macair/Desktop/Robotics Website/`
- **Handoff Folder:** `/Users/macair/Desktop/Robotics Website/handoff/` (tracked in Git; synchronized copies of `PROJECT_PROGRESS.md`, `PROJECT_STATE.md`, `PROJECT_TODO.md`, `DECISIONS.md`, `ROADMAP.md`)
- **Git Branch:** `main`
- **Previous Phase Commit:** `61e62609138c19a35ae03365804ba96f0c4c5af6` (`feat(phase-1): migrate foundation to Neon PostgreSQL, Prisma, and provider-independent OIDC`)
- **Branding Placeholder:** `Robotics Lab` (configurable via `SystemSetting: branding`)
- **Allowed Domain (Intended Default):** `pwioi.com` (configurable via `SystemSetting: auth` / `ALLOWED_EMAIL_DOMAINS`)
- **Inventory Status:** Intentionally empty (zero fabricated data)

## Completed Modules (Phase 1)
- [x] Phase 0 repository/Firebase audit and Neon/Prisma migration plan approved
- [x] Removed Firebase SDKs (`firebase`, `firebase-admin`) and Firebase config (`firebase.json`, `firestore.rules`, `firestore.indexes.json`)
- [x] Normalized PostgreSQL/Prisma schema (`prisma/schema.prisma`) with SQL `CHECK` constraints and partial unique index (`prisma/migrations/0001_init/migration.sql`)
- [x] Server-only Prisma Client singleton (`src/lib/db/prisma.ts`) and Docker-compatible Next.js `standalone` config (`next.config.ts`)
- [x] Provider-independent OIDC foundation (`src/lib/auth/oidc.ts`, `/api/auth/oidc/login`, `/api/auth/oidc/callback`) + DB-backed revocable HTTP-only `__session` cookies (`src/lib/auth/session.ts`)
- [x] Strictly isolated dev-only login (`src/lib/auth/dev-auth.ts`, `/api/auth/dev-login`) disabled in production
- [x] Protected one-time CLI-only first-admin bootstrap (`scripts/bootstrap-admin.ts`; removed public `/api/admin/bootstrap`)
- [x] Preserved dark-first responsive shell (`AppShell`, `ThemeToggle`, `EmptyState`), RBAC, and unit tests (5 files / 21 tests passing)
- [x] Updated ADRs (`ADR-010`..`ADR-013`, marking Firebase ADRs superseded) and synchronized `handoff/` documentation
- [x] Linked Neon project `curly-hat-22770908` (`org-restless-sky-97821215`, `neon.ts`, `.env.local`), configured Neon MCP server (`antigravity`), installed project Neon agent skills (`.agents/skills/`), and aligned `prisma/schema.prisma` to `DATABASE_URL_UNPOOLED`
