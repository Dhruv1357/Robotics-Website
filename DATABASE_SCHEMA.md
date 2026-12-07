# Database Schema (Cloud Firestore)

All 12 core collections and their invariants are documented below.

## Collections

1. **`users/{uid}`** — `uid`, `fullName`, `email`, `emailVerified`, `phone`, `phoneVerified`, `studentId`, `department`, `academicYear`, `photoUrl`, `role` (`member` | `coordinator` | `admin`), `status` (`active` | `suspended`), `notificationPreferences` (`{ emailEnabled, smsEnabled, smsConsentAt }`), `activeBorrowCount`, `createdAt`, `updatedAt`.
2. **`categories/{categoryId}`** — `id`, `name`, `slug`, `description`, `isActive`, `equipmentCount`, `createdAt`, `updatedAt`.
3. **`equipment/{equipmentId}`** — `id`, `name`, `normalizedName`, `description`, `categoryId`, `categoryName`, `imageUrl`, `trackingMode` (`quantity` | `individual`), `unit`, `stockVerified` (`boolean`), `totalVerifiedQty`, `availableQty`, `borrowedQty`, `projectAllocatedQty`, `damagedQty`, `lostQty`, `underRepairQty`, `storageBoxIds`, `minStockThreshold`, `isActive`, `createdAt`, `updatedAt`.
4. **`storageBoxes/{boxId}`** — `id`, `boxNumber`, `shelfLocation`, `compartment`, `description`, `isActive`, `createdAt`, `updatedAt`.
5. **`stockLocations/{equipmentId}_{boxId}`** — `equipmentId`, `boxId`, `boxNumber`, `quantityAvailable`, `updatedAt`.
6. **`assets/{assetId}`** — `id`, `assetTag`, `serialNumber`, `equipmentId`, `boxId`, `boxNumber`, `condition`, `status`, `currentBorrowRecordId`, `currentHolderId`, `notes`, `createdAt`, `updatedAt`.
7. **`equipmentRequests/{requestId}`** — `id`, `memberId`, `memberName`, `memberEmail`, `equipmentId`, `equipmentName`, `trackingMode`, `requestedQty`, `purpose`, `projectName`, `returnPolicy`, `expectedReturnDate`, `remarks`, `status`, `reviewedBy`, `reviewedAt`, `rejectionReason`, `borrowRecordId`, `idempotencyKey`, `createdAt`, `updatedAt`.
8. **`borrowRecords/{borrowId}`** — `id`, `sourceType`, `requestId`, `memberId`, `memberName`, `equipmentId`, `equipmentName`, `trackingMode`, `assetIds`, `boxBreakdown`, `quantityIssued`, `quantityReturned`, `quantityDamaged`, `quantityLost`, `outstandingQuantity`, `returnPolicy`, `checkoutDate`, `expectedReturnDate`, `status`, `isOverdue`, `hasPendingReturn`, `pendingReturnQty`, `hasPendingExtension`, `reminderScheduleVersion`, `nextReminderAt`, `lastReminderSentAt`, `overdueRemindersSent`, `remindersStopped`, `issuedBy`, `purpose`, `projectName`, `remarks`, `idempotencyKey`, `createdAt`, `updatedAt`.
   - Subcollections: `returns/{returnId}`, `extensions/{extensionId}`.
9. **`inventoryTransactions/{txId}`** (Append-Only) — `id`, `type`, `equipmentId`, `equipmentName`, `assetId`, `fromBoxId`, `toBoxId`, `quantityDelta`, `stockSnapshotBefore`, `stockSnapshotAfter`, `borrowRecordId`, `requestId`, `memberId`, `actorId`, `actorRole`, `reason`, `idempotencyKey`, `createdAt`.
10. **`notifications/{notificationId}`** — `id`, `memberId`, `borrowRecordId`, `requestId`, `notificationType`, `channel`, `recipientMasked`, `subject`, `message`, `scheduleVersion`, `outstandingQtySnapshot`, `scheduledAt`, `sentAt`, `status`, `attemptCount`, `maxAttempts`, `nextRetryAt`, `provider`, `providerMessageId`, `providerResponse`, `failureReason`, `idempotencyKey`, `createdAt`, `updatedAt`.
11. **`auditLogs/{logId}`** (Append-Only) — `id`, `actorId`, `actorEmail`, `actorRole`, `action`, `targetCollection`, `targetId`, `beforeState`, `afterState`, `reason`, `createdAt`.
12. **`settings/{settingId}`** — Singleton documents: `branding`, `auth`, `notifications`, `reminders`.

## Key Invariants

- When `equipment.stockVerified === true`:
  `totalVerifiedQty === availableQty + borrowedQty + projectAllocatedQty + damagedQty + lostQty + underRepairQty`
- When `equipment.trackingMode === 'quantity'` and `stockVerified === true`:
  `sum(stockLocations.quantityAvailable for equipmentId) === equipment.availableQty`
- On `borrowRecords`:
  `outstandingQuantity === quantityIssued - quantityReturned - quantityDamaged - quantityLost >= 0`
