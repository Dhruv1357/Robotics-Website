# Development Roadmap

- **Phase 0 (Complete):** Repository and architecture audit, Firebase dependency inventory, Neon PostgreSQL + Prisma + OIDC migration plan.
- **Phase 1 (Complete):** Neon PostgreSQL + Prisma schema & initial SQL migration (`0001_init`), server-only Prisma client, provider-independent OIDC foundation, DB-backed HTTP-only sessions, strictly isolated dev-only auth, protected CLI-only first-admin bootstrap, RBAC & reusable dark-first UI shell.
- **Phase 2 (Next):** Responsive application shell polish, role-based navigation updates, real-DB role dashboards, user management, categories CRUD, equipment catalog CRUD (`stockVerified` unknown-vs-zero), and storage box CRUD.
- **Phase 3:** Quantity-based inventory (`StorageLocation`), individually tracked assets (`Asset`), stock verification, box transfers, append-only `InventoryTransaction` & `AuditLog` history.
- **Phase 4:** Equipment requests, Coordinator approval/rejection, atomic Approve & Issue, direct checkout, and borrowing dashboards.
- **Phase 5:** Return-expected & project-allocation policies, member-initiated returns & Coordinator verification (full, partial, damaged, lost), extension requests, and policy overrides with audit history.
- **Phase 6 (Future Enhancements):** Email/SMS reminders, CSV import/export, QR codes, analytics, provider-independent file storage integration, deployment, and optional `pgvector` search if justified.
