# Changelog

All notable changes to this project are documented per phase.

## [Unreleased] - Device-Specific Hover & Robot Model Printing (2027-01-02)
- Inset native filter arrows, consistent 48px control height and responsive filter wrapping; aligned equipment/storage searches and card/list controls. No filtering or access behavior changed.
- Removed the shared artwork scan. All 13 demo equipment and six storage schematics now animate relevant components: rotating motor/servo shafts, board/cable signal flows, sensor emission, dial/waveform/measurement motion, doors, drawers, racks, bins, cases and repair tools. Wheel and LED variants also support rotation and illumination for matching future records. Actual stock status LEDs remain static.
- Dashboard printer now initializes with a completely empty plate on page entry/reload, prints an eleven-layer robot-head model with eye/mouth cutouts and antenna, parks, and clears/reprints on pointer re-entry. Verified reload and hover with live zero-to-eleven layer samples, all 19 current card animations and tracking filter in the isolated app. 139 tests, lint and typecheck passed. Local only.

## [Unreleased] - Distinct Dashboard Fabrication Scene (2027-01-02)
- Replaced the dashboard's duplicate articulated arm with an original animated 3D printer. The nozzle traverses six alternating layer passes, retracts and parks; the finite cycle plays on entry and on pointer re-entry without a replay button. Matte light/dark materials and reduced-motion support are retained. The original public and sign-in arm remains unchanged.
- Verified real isolated test dashboard in both themes, entry/hover motion, successive deposited layers, absence of the replay button and sign-out. 117 tests, lint, typecheck and isolated production build passed. Local UI-only change pending review.

## [Unreleased] - Matte Arm & Shared Workbench (2027-01-01)
- Replaced angle-sensitive metallic SVG stroke gradients with solid matte steel palettes for light and dark themes, preserving link contrast while moving. One continuous industrial workbench supports both the robot mount and the sample part; the dashboard and transfer gantry match.
- Updated contact heights and retained all clearance and linkage geometry checks. Verified public and sign-in artwork plus dashboard in-browser, including identical computed light-mode link colors while carrying and at rest. 113 tests, typecheck, lint and isolated production build passed. New local changes only.

## [Unreleased] - Realistic Tabletop Pick-and-Place (2027-01-01)
- Replaced moving target artwork with a fixed tabletop and physical sample part. The illustrated arm descends to its part, closes its gripper, lifts and returns the part before releasing and retracting. Shared homepage, sign-in/onboarding and dashboard motion keeps rigid link lengths and the gripper above the table in every sampled pose; transfer gantry also uses source and destination platforms.
- One finite replayable cycle, with reduced-motion and forced-color support and no changes to actual inventory or authentication. Verified 111 unit tests, including 2,002 sampled arm poses, typecheck, lint, isolated production build and live browser pickup/place scenes.

## [Unreleased] - Distinct Schematics & Articulated Hover Motion (2027-01-01)
- All 13 existing demo equipment types and six storage boxes now have distinct vector silhouettes, retained on detail pages. Added record-specific decorative marks and category fallback for unfamiliar records.
- Hover/focus raises and illuminates cards, sweeps a visible scanner across the schematic, and actuates rotors, drawers, lids or traces where applicable. Sidebar navigation gains an animated circuit sweep and icon movement.
- Original homepage and sign-in robot arms now articulate at the depicted shoulder, elbow, wrist and gripper, returning to their resting pose after one finite cycle. Dashboard arm likewise replays on pointer entry or its existing button. Retains the home-to-login morph and credential-only rover, respects reduced motion.
- Prior reviewed checkpoint `516d437` was pushed to `Dhruv` before the new changes; main was not touched. Verified 107 unit tests, lint, typecheck, isolated production build and browser entry/replay motion, all 19 distinct silhouettes, hover and both themes. New changes remain local.

## [Unreleased] - Robotics Command-Center Identity (2027-01-01)
- Original equipment and storage schematics, responsive card/list layouts, detail illustrations, actual stock state indicators and hovering motor/sensor details.
- Replayable animated arm on dashboard, verification probe uses actual stock verification ratio; circuit scanner appears only during real route loading.
- Successful inventory transfers animate a gantry carrying a package; actual asset saves, box verifications and counts display nonblocking scanner confirmation. No artificial wait, reduced-motion support and no backend or authentication changes.
- Browser-verified actual synthetic transfer, filtering, cards/list parity and read-only member permissions, replay motion, light/dark and mobile. 103 unit tests, lint, typecheck and isolated production build passed. Subsequently pushed reviewed checkpoint 516d437 on 2027-01-01.

## [Unreleased] - Phase 3 Inventory Management (2027-01-01)
- Multi-location physical verification, absolute stock corrections and transactional transfers; whole-box quantity certification; serialized asset registration, full verification, placement, maintenance/lost/damaged/retired lifecycle status and reconciled totals.
- Append-only inventory history and admin audit viewer; Serializable changes, idempotency, expected-state checks, audit pairing and safe deactivation guards. No schema migration or production writes.
- Optional real-service synthetic seed for isolated local test app: 13 equipment types, 6 boxes, 6 categories, 7 tagged assets, clear sample labels; no borrowing mock records.
- Verified 91 unit tests, 63 live HTTP/DB assertions including concurrency and rollback, real Coordinator transfer and asset edit, Member read-only and Admin audit access. Typecheck, lint and isolated production build passed.
- Rollback checkpoint: merged `58ed875` plus local tags and private isolated database archive. Local changes only; user review before push.

## [Unreleased] - Smooth Sign-in & Dashboard Motion (2026-12-31)
- Sequenced outgoing/incoming text, matched the complete artwork frame during the native morph and avoided duplicate theme snapshots.
- Switched the rover and bar to fractional transform-only movement; added a bounded, real-dashboard-ready dissolve after 100%. Compact local test form avoids unnecessary scrolling.
- Verified actual screen recording and intermediate browser frames, light/dark Member/Admin authentication, failure/logout and 390px mobile. All 76 tests, lint, typecheck and isolated production build passed.

## [Unreleased] - Credential-only Robotics Rover Progress (2026-12-31)
- Restored the immediate shared-element homepage-to-login artwork morph. Local test and college-provider links navigate without an artificial loading delay.
- Actual credential submission displays an original miniature rover with turning wheels, numeric progress and a synchronized bar over 2 seconds for fast successful requests. Never reaches 100% before real authentication; rejected requests clear immediately. Reduced motion parks the rover.
- Browser-verified light/dark, actual local Member sign-in/logout and rejected credentials; 73 tests, lint, typecheck and isolated production build passed. No authentication or database changes.

## [Superseded entry loading] - Robotics Identity & Sign-in Entry Progress (2026-12-31)
- Added a visible ~1.6-second preparation progress at both homepage Sign in CTAs and the local test shortcut, with the existing native/artwork reveal afterward; future college-provider redirect receives the same presentation. Actual sign-in confirms only after server success, and errors clear immediately.
- Added original controller, storage and secure-access schematic illustrations, circuit trace backgrounds and circuit-inspired progress card; exact robot-arm hero and approved theme transition retained.
- Verified desktop/mobile entry, real local Member sign-in/logout, failure behavior and all 72 unit tests, lint, typecheck and production build. No auth/security changes.

## [Unreleased] - Golden Lens & Sign-in Progress (2026-12-31)
- Restored a shared golden light-mode lens, retaining the dark silver-blue material and elastic motion.
- Added an animated glass verification and confirmation progress card to the actual test sign-in form. Fast success presents for about 1.6 seconds; refuses immediately on real errors and skips presentation delay with reduced motion. Existing server authentication and real workspace unchanged.
- Verified both themes, timing, real local login/logout and rejected-domain behavior; 72 unit tests, lint, typecheck and production build passed.

## [Unreleased] - Premium Interaction & Sign-in Motion (2026-12-31)
- Refined the Light/Dark switch into a reflective, elastic liquid-glass lens with moving highlight and animated icons, retaining saved settings and accessible two-button operation.
- Added shared-element sign-in transition with the original robot arm artwork, staggered scene fallback, circuit-grid background and glass card highlight. Real development sign-in has busy/success feedback and dashboard arrival motion. No authentication changes or artificial wait; reduced motion respected.
- Verified both homepage sign-in buttons, native transition cleanup, direct-entry fallback, keyboard/mobile theme switching, local test login and all 68 tests, lint, typecheck and production build.

## [Unreleased] - Local Functional Testing & Homepage Restoration (2026-12-31)
- Added a localhost-development-only link to the separately running local test sign-in, and displayed disposable account emails on that test page. Production sign-in and role protection unchanged.
- Restored the preferred original robot-arm homepage and removed the public miniature dashboard; real full-screen dashboard and sidebar remain available after sign-in.
- Added an explicitly isolated, loopback-only Docker PostgreSQL development launcher with a separate test database and disposable Member/Coordinator/Admin identities. No production/Neon writes or college credentials. Fixed optional empty development login inputs.
- Verified all three local roles, full dashboard, administrator-only API, logout/revocation and regular app dev-auth denial. All 67 tests, lint, typecheck and separate production build succeeded.

## [Superseded] - Public Dashboard Showcase (2026-12-31)
- Added an interactive homepage preview of Member, Coordinator and Administrator dashboard designs; illustrative metrics are hidden and controls do not grant roles or access records.
- Updated the public hero, feature section and onboarding links; verified anonymous dashboard still requires sign-in. 57 tests, lint, TypeScript and production build passed.

## [Unreleased] - Authenticated Workspace UI Refresh (2026-12-31)
- Refreshed role-aware dashboard cards, quick actions, catalog verification, attention and activity layouts without new business logic or made-up inventory.
- Added collapsible sticky sidebar, active route indicators, breadcrumb header, and accessible mobile modal navigation.
- Verified live Member and Coordinator dashboard on isolated development server with disposable account cleanup; Admin-specific presentation verified in regression tests and offline role preview. 55 tests, lint, typecheck and production build passed.

## [Unreleased] - Public UI Refresh (2026-12-31)
- Added an original liquid-glass theme selector; refined to two explicit Light/Dark positions at Dhruv’s request, with legacy System preference migration, animated colors, saved preference, cross-tab synchronization, reduced-motion support and high-contrast fallback.
- Polished the responsive hero, framed illustration, header, feature cards and shared UI shapes; verified 44px theme touch targets and desktop/mobile switching.
- Refreshed the homepage and sign-in/onboarding layout with original robotics artwork, responsive spacing, glass surfaces and clearer student-facing copy.
- No changes to authentication logic, database, inventory, or implementation phases; local review only.

## [Unreleased] - Phase 2 Stabilization (2026-12-30)
- Verified local IPv4/IPv6 PostgreSQL connectivity, pooled/direct Prisma queries, and current Neon dev migration; prior P1001 no longer reproduced.
- Verified 62 real application HTTP/database checks (RBAC, CRUD, bootstrap, audit, session revocation) and removed all temporary test data.
- Hardened mandatory verified email, OIDC issuer/expiry/subject and userinfo binding, account linking, fail-closed domain policy, Serializable first-admin bootstrap, and development authentication isolation; fixed health phase indicator.
- Updated Prisma CLI/first-admin scripts for Node 22 local environment loading; 45 unit tests across 11 files, typecheck, lint, Prisma validation/migration status and isolated production build passed. Built server rejected development login in production even when the flag was enabled.
- No production database access or GitHub push; Phase 3 not started; real college OIDC metadata and first-admin identity remain pending.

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
