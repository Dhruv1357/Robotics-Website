# Database Schema (Neon PostgreSQL + Prisma)

Defined in [`prisma/schema.prisma`](./prisma/schema.prisma) and [`prisma/migrations/0001_init/migration.sql`](./prisma/migrations/0001_init/migration.sql).

## Core Tables

1. **`User`** — `id`, `oidcSubject` (unique nullable), `email` (unique), `emailVerified`, `fullName`, `studentId`, `department`, `academicYear`, `phone`, `phoneVerified`, `photoUrl`, `role` (`MEMBER` | `COORDINATOR` | `ADMIN`), `status` (`ACTIVE` | `SUSPENDED`), `createdAt`, `updatedAt`.
2. **`Session`** — `id`, `tokenHash` (unique SHA-256), `userId` (FK -> `User`, cascade), `expiresAt`, `revokedAt`, `ipAddress`, `userAgent`, `createdAt`.
3. **`Category`** — `id`, `name` (unique), `slug` (unique), `description`, `isActive`, `createdAt`, `updatedAt`.
4. **`StorageBox`** — `id`, `code` (unique), `name`, `physicalLocation`, `description`, `notes`, `quantityVerificationStatus` (`UNVERIFIED` | `VERIFIED`), `isActive`, `createdAt`, `updatedAt`.
5. **`Equipment`** — `id`, `name`, `normalizedName` (unique), `description`, `categoryId` (FK -> `Category`), `imageRef`, `trackingType` (`QUANTITY` | `INDIVIDUAL`), `unit`, `stockVerified` (`false` by default), `totalVerifiedQty`, `availableQty`, `issuedQty`, `projectAllocatedQty`, `damagedQty`, `lostQty`, `underRepairQty`, `minStockThreshold`, `isActive`, `createdAt`, `updatedAt`.
6. **`StorageLocation`** (Quantity-based equipment only) — `id`, `equipmentId` (FK -> `Equipment`), `storageBoxId` (FK -> `StorageBox`), `quantityAvailable`, `stockVerified`, `updatedAt`. Unique `(equipmentId, storageBoxId)`.
7. **`Asset`** (Individual-tracked equipment only) — `id`, `equipmentId` (FK -> `Equipment`), `storageBoxId` (FK -> `StorageBox` nullable), `assetTag` (unique), `serialNumber` (unique nullable), `condition` (`EXCELLENT` | `GOOD` | `FAIR` | `DAMAGED`), `status` (`UNVERIFIED` | `AVAILABLE` | `ISSUED` | `DAMAGED` | `LOST` | `UNDER_REPAIR` | `RETIRED`), `notes`, `createdAt`, `updatedAt`.
8. **`EquipmentRequest`** — `id`, `memberId`, `equipmentId`, `requestedQty`, `purpose`, `projectName`, `returnPolicy` (`RETURN_EXPECTED` | `PROJECT_ALLOCATION`), `expectedReturnDate`, `remarks`, `status` (`PENDING` | `APPROVED` | `REJECTED` | `CANCELLED` | `FULFILLED` | `EXPIRED`), `reviewedById`, `reviewedAt`, `rejectionReason`, `idempotencyKey` (unique), `createdAt`, `updatedAt`.
9. **`Borrowing`** — `id`, `requestId` (unique nullable), `memberId`, `issuedById`, `returnPolicy`, `status` (`ACTIVE` | `PARTIALLY_RETURNED` | `RETURNED` | `ALLOCATED` | `CLOSED_WITH_ISSUES`), `checkoutDate`, `expectedReturnDate`, `purpose`, `projectName`, `remarks`, `idempotencyKey` (unique), `createdAt`, `updatedAt`.
10. **`BorrowingItem`** — `id`, `borrowingId`, `equipmentId`, `assetId` (nullable), `storageBoxId` (nullable), `quantityIssued`, `quantityReturned`, `quantityDamaged`, `quantityLost`, `outstandingQuantity`, `createdAt`, `updatedAt`.
11. **`ReturnSubmission`** & **`ReturnSubmissionItem`** — Member-initiated returns (`PENDING_VERIFICATION`) verified physically by Coordinators (`VERIFIED` | `REJECTED`), recording returned, damaged, and lost quantities per `BorrowingItem` with `idempotencyKey` uniqueness.
12. **`ExtensionRequest`** — `id`, `borrowingId`, `memberId`, `requestedDueDate`, `reason`, `status` (`PENDING` | `APPROVED` | `REJECTED`), `reviewedById`, `reviewedAt`, `reviewNote`, `createdAt`, `updatedAt`.
13. **`InventoryTransaction`** (Append-Only) — `id`, `action`, `equipmentId`, `assetId`, `fromBoxId`, `toBoxId`, `quantityDelta`, `beforeSnapshot`, `afterSnapshot`, `borrowingId`, `requestId`, `actorId`, `reason`, `notes`, `idempotencyKey` (unique), `createdAt`.
14. **`AuditLog`** (Append-Only) — `id`, `actorId`, `actorRole`, `action`, `entityType`, `entityId`, `beforeState`, `afterState`, `reason`, `createdAt`.
15. **`SystemSetting`** — `key` (`"branding"`, `"auth"`, ...), `value` (`Json`), `updatedById`, `updatedAt`.

## Database Constraints & Anti-Duplicate Invariants

- **Strict Tracking Separation:** `QUANTITY` equipment tracks counts exclusively in `StorageLocation`; `INDIVIDUAL` equipment tracks physical units exclusively in `Asset` (never duplicated into `StorageLocation`).
- **`Equipment` SQL `CHECK` Constraints:**
  - All quantity buckets (`totalVerifiedQty`, `availableQty`, `issuedQty`, `projectAllocatedQty`, `damagedQty`, `lostQty`, `underRepairQty`, `minStockThreshold`) `>= 0`.
  - When `stockVerified = true`: `totalVerifiedQty = availableQty + issuedQty + projectAllocatedQty + damagedQty + lostQty + underRepairQty`.
- **`StorageLocation` SQL `CHECK`:** `quantityAvailable >= 0`.
- **`BorrowingItem` SQL `CHECK` & Partial Unique Index:**
  - `quantityIssued > 0`, `quantityReturned >= 0`, `quantityDamaged >= 0`, `quantityLost >= 0`, `outstandingQuantity >= 0`, and `outstandingQuantity = quantityIssued - quantityReturned - quantityDamaged - quantityLost`.
  - Partial unique index `BorrowingItem_active_asset_unique_idx` on `("assetId") WHERE "assetId" IS NOT NULL AND "outstandingQuantity" > 0` prevents duplicate concurrent checkouts of the same serialized asset.

## Phase 2 Stabilization Note (2026-12-30)
The recorded `0001_init` migration remains unchanged and `npm run db:migrate:status` reports the verified development schema is current. First-admin bootstrap now runs in a Serializable Prisma transaction (ADR-016), without a schema or migration change. Temporary application smoke-test rows were cleaned from all application tables. Production was not connected to or modified.
