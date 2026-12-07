# Robotics Lab — Inventory & Equipment Management System

A modular monolithic web application for managing a college robotics club's equipment catalog, storage boxes, member borrowing, project allocations, returns, automated email/SMS reminders, and administrative operations.

> **Configurable Branding:** Uses `"Robotics Lab"` as a configurable placeholder until finalized by an administrator in system settings.
> **Empty-Inventory Safe:** Ships with zero fabricated inventory, member, box, or domain data.

## Tech Stack

- **Frontend:** Next.js App Router, TypeScript (strict), Tailwind CSS v4, shadcn/ui-style components, Lucide icons, React Hook Form, Zod
- **Backend:** Next.js Route Handlers, Firebase Admin SDK, Cloud Firestore, Firebase Authentication
- **Automation (Phase 6):** Scheduled Firebase Cloud Functions v2 + configurable Email (Resend) & SMS (Twilio / India DLT)
- **Testing:** Vitest (+ Firebase Local Emulator Suite in integration phases)

## Quick Start (Local Development)

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env.local
   ```
   Fill in your Firebase Web SDK (`NEXT_PUBLIC_FIREBASE_*`) and Firebase Admin SDK (`FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`) credentials. Never commit `.env.local`.

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Provision the first Administrator**
   - Register and verify a college email account through Firebase Authentication.
   - Run the CLI bootstrap script (recommended):
     ```bash
     npm run bootstrap:admin -- --email your-admin@college.edu --domain college.edu
     ```
   - Or invoke the self-locking endpoint `POST /api/admin/bootstrap` with `x-bootstrap-secret: $ADMIN_BOOTSTRAP_SECRET` (only works when zero admins exist).

## Verification Commands

```bash
npm run typecheck
npm run lint
npm run test
npm run build
```

## Documentation

- [ARCHITECTURE.md](./ARCHITECTURE.md) — System design, auth architecture, state machines, and security model
- [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) — Firestore collections, invariants, and composite indexes
- [ROADMAP.md](./ROADMAP.md) — 8-phase controlled delivery roadmap
- [PROJECT_STATE.md](./PROJECT_STATE.md) — Current phase status and implemented modules
- [DECISIONS.md](./DECISIONS.md) — Architectural decision log
- [CHANGELOG.md](./CHANGELOG.md) — Phase-by-phase change history
