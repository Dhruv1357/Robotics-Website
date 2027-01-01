# Development Roadmap

- **Phase 0 (Complete):** Repository and architecture audit, Firebase dependency inventory, Neon PostgreSQL + Prisma + OIDC migration plan.
- **Phase 1 (Complete):** Neon PostgreSQL + Prisma schema & initial SQL migration (`0001_init`), server-only Prisma client, provider-independent OIDC foundation, DB-backed HTTP-only sessions, strictly isolated dev-only auth, protected CLI-only first-admin bootstrap, RBAC & reusable dark-first UI shell.
- **Phase 2 (Stabilized / Merged):** Responsive shell, role-aware dashboards, user management, categories/equipment/storage-box CRUD; actual Prisma/Neon HTTP and RBAC verification passed, including authentication hardening (ADR-016). Real college OIDC provider confirmation and permanent first-admin provisioning remain pending.
- **Phase 3 (Implemented Locally / Review Pending):** Quantity-based inventory (`StorageLocation`), individually tracked assets (`Asset`), stock verification, box transfers, append-only `InventoryTransaction` & `AuditLog` history.
- **Phase 4 (Awaiting Separate Approval):** Equipment requests, Coordinator approval/rejection, atomic Approve & Issue, direct checkout, and borrowing dashboards.
- **Phase 5:** Return-expected & project-allocation policies, member-initiated returns & Coordinator verification (full, partial, damaged, lost), extension requests, and policy overrides with audit history.
- **Phase 6 (Future Enhancements — Deferred):**
  - Multi-provider email/SMS notifications (`ADR-014`: provider-independent interface, **Resend** primary, **Brevo** fallback, extensible adapters, configurable priority/failover/quotas, error classification, idempotency & delivery logs, env-only API keys) & configurable reminder schedules.
  - CSV bulk import/export, QR codes, analytics, provider-independent file storage integration, deployment, and optional `pgvector` search if justified.
