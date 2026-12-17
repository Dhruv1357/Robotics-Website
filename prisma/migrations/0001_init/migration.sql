-- CreateSchema
CREATE SCHEMA IF NOT EXISTS "public";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('MEMBER', 'COORDINATOR', 'ADMIN');

-- CreateEnum
CREATE TYPE "AccountStatus" AS ENUM ('ACTIVE', 'SUSPENDED');

-- CreateEnum
CREATE TYPE "TrackingType" AS ENUM ('QUANTITY', 'INDIVIDUAL');

-- CreateEnum
CREATE TYPE "ReturnPolicy" AS ENUM ('RETURN_EXPECTED', 'PROJECT_ALLOCATION');

-- CreateEnum
CREATE TYPE "QuantityVerificationStatus" AS ENUM ('UNVERIFIED', 'VERIFIED');

-- CreateEnum
CREATE TYPE "AssetCondition" AS ENUM ('EXCELLENT', 'GOOD', 'FAIR', 'DAMAGED');

-- CreateEnum
CREATE TYPE "AssetStatus" AS ENUM ('UNVERIFIED', 'AVAILABLE', 'ISSUED', 'DAMAGED', 'LOST', 'UNDER_REPAIR', 'RETIRED');

-- CreateEnum
CREATE TYPE "RequestStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED', 'CANCELLED', 'FULFILLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "BorrowingStatus" AS ENUM ('ACTIVE', 'PARTIALLY_RETURNED', 'RETURNED', 'ALLOCATED', 'CLOSED_WITH_ISSUES');

-- CreateEnum
CREATE TYPE "ReturnSubmissionStatus" AS ENUM ('PENDING_VERIFICATION', 'VERIFIED', 'REJECTED');

-- CreateEnum
CREATE TYPE "ExtensionStatus" AS ENUM ('PENDING', 'APPROVED', 'REJECTED');

-- CreateEnum
CREATE TYPE "InventoryActionType" AS ENUM ('EQUIPMENT_CREATED', 'STOCK_VERIFIED', 'STOCK_ADDED', 'STOCK_REMOVED', 'STOCK_TRANSFERRED', 'ASSET_CREATED', 'ASSET_UPDATED', 'EQUIPMENT_ISSUED', 'EQUIPMENT_RETURNED', 'PARTIAL_RETURN', 'DAMAGED_RECORDED', 'LOST_RECORDED', 'INVENTORY_CORRECTION');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "oidcSubject" TEXT,
    "email" TEXT NOT NULL,
    "emailVerified" BOOLEAN NOT NULL DEFAULT false,
    "fullName" TEXT NOT NULL,
    "studentId" TEXT,
    "department" TEXT,
    "academicYear" TEXT,
    "phone" TEXT,
    "phoneVerified" BOOLEAN NOT NULL DEFAULT false,
    "photoUrl" TEXT,
    "role" "UserRole" NOT NULL DEFAULT 'MEMBER',
    "status" "AccountStatus" NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Session" (
    "id" TEXT NOT NULL,
    "tokenHash" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "revokedAt" TIMESTAMP(3),
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Session_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Category" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Category_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StorageBox" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "physicalLocation" TEXT NOT NULL,
    "description" TEXT,
    "notes" TEXT,
    "quantityVerificationStatus" "QuantityVerificationStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StorageBox_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipment" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "description" TEXT,
    "categoryId" TEXT NOT NULL,
    "imageRef" TEXT,
    "trackingType" "TrackingType" NOT NULL,
    "unit" TEXT NOT NULL DEFAULT 'pcs',
    "stockVerified" BOOLEAN NOT NULL DEFAULT false,
    "totalVerifiedQty" INTEGER NOT NULL DEFAULT 0,
    "availableQty" INTEGER NOT NULL DEFAULT 0,
    "issuedQty" INTEGER NOT NULL DEFAULT 0,
    "projectAllocatedQty" INTEGER NOT NULL DEFAULT 0,
    "damagedQty" INTEGER NOT NULL DEFAULT 0,
    "lostQty" INTEGER NOT NULL DEFAULT 0,
    "underRepairQty" INTEGER NOT NULL DEFAULT 0,
    "minStockThreshold" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Equipment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "StorageLocation" (
    "id" TEXT NOT NULL,
    "equipmentId" TEXT NOT NULL,
    "storageBoxId" TEXT NOT NULL,
    "quantityAvailable" INTEGER NOT NULL DEFAULT 0,
    "stockVerified" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "StorageLocation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Asset" (
    "id" TEXT NOT NULL,
    "equipmentId" TEXT NOT NULL,
    "storageBoxId" TEXT,
    "assetTag" TEXT NOT NULL,
    "serialNumber" TEXT,
    "condition" "AssetCondition" NOT NULL DEFAULT 'GOOD',
    "status" "AssetStatus" NOT NULL DEFAULT 'UNVERIFIED',
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Asset_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EquipmentRequest" (
    "id" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "equipmentId" TEXT NOT NULL,
    "requestedQty" INTEGER NOT NULL,
    "purpose" TEXT NOT NULL,
    "projectName" TEXT,
    "returnPolicy" "ReturnPolicy" NOT NULL DEFAULT 'RETURN_EXPECTED',
    "expectedReturnDate" TIMESTAMP(3),
    "remarks" TEXT,
    "status" "RequestStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EquipmentRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Borrowing" (
    "id" TEXT NOT NULL,
    "requestId" TEXT,
    "memberId" TEXT NOT NULL,
    "issuedById" TEXT NOT NULL,
    "returnPolicy" "ReturnPolicy" NOT NULL,
    "status" "BorrowingStatus" NOT NULL DEFAULT 'ACTIVE',
    "checkoutDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expectedReturnDate" TIMESTAMP(3),
    "purpose" TEXT NOT NULL,
    "projectName" TEXT,
    "remarks" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Borrowing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BorrowingItem" (
    "id" TEXT NOT NULL,
    "borrowingId" TEXT NOT NULL,
    "equipmentId" TEXT NOT NULL,
    "assetId" TEXT,
    "storageBoxId" TEXT,
    "quantityIssued" INTEGER NOT NULL,
    "quantityReturned" INTEGER NOT NULL DEFAULT 0,
    "quantityDamaged" INTEGER NOT NULL DEFAULT 0,
    "quantityLost" INTEGER NOT NULL DEFAULT 0,
    "outstandingQuantity" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BorrowingItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReturnSubmission" (
    "id" TEXT NOT NULL,
    "borrowingId" TEXT NOT NULL,
    "submittedById" TEXT NOT NULL,
    "verifiedById" TEXT,
    "status" "ReturnSubmissionStatus" NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "notes" TEXT,
    "verificationNotes" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" TIMESTAMP(3),

    CONSTRAINT "ReturnSubmission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ReturnSubmissionItem" (
    "id" TEXT NOT NULL,
    "returnSubmissionId" TEXT NOT NULL,
    "borrowingItemId" TEXT NOT NULL,
    "quantityReturned" INTEGER NOT NULL DEFAULT 0,
    "quantityDamaged" INTEGER NOT NULL DEFAULT 0,
    "quantityLost" INTEGER NOT NULL DEFAULT 0,
    "storageBoxId" TEXT,
    "notes" TEXT,

    CONSTRAINT "ReturnSubmissionItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExtensionRequest" (
    "id" TEXT NOT NULL,
    "borrowingId" TEXT NOT NULL,
    "memberId" TEXT NOT NULL,
    "requestedDueDate" TIMESTAMP(3) NOT NULL,
    "reason" TEXT NOT NULL,
    "status" "ExtensionStatus" NOT NULL DEFAULT 'PENDING',
    "reviewedById" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "reviewNote" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ExtensionRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "InventoryTransaction" (
    "id" TEXT NOT NULL,
    "action" "InventoryActionType" NOT NULL,
    "equipmentId" TEXT NOT NULL,
    "assetId" TEXT,
    "fromBoxId" TEXT,
    "toBoxId" TEXT,
    "quantityDelta" INTEGER NOT NULL,
    "beforeSnapshot" JSONB NOT NULL,
    "afterSnapshot" JSONB NOT NULL,
    "borrowingId" TEXT,
    "requestId" TEXT,
    "actorId" TEXT NOT NULL,
    "reason" TEXT,
    "notes" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "InventoryTransaction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "actorId" TEXT,
    "actorRole" "UserRole",
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "beforeState" JSONB,
    "afterState" JSONB,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemSetting" (
    "key" TEXT NOT NULL,
    "value" JSONB NOT NULL,
    "updatedById" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SystemSetting_pkey" PRIMARY KEY ("key")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_oidcSubject_key" ON "User"("oidcSubject");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "User_role_status_idx" ON "User"("role", "status");

-- CreateIndex
CREATE INDEX "User_studentId_idx" ON "User"("studentId");

-- CreateIndex
CREATE UNIQUE INDEX "Session_tokenHash_key" ON "Session"("tokenHash");

-- CreateIndex
CREATE INDEX "Session_userId_revokedAt_idx" ON "Session"("userId", "revokedAt");

-- CreateIndex
CREATE INDEX "Session_expiresAt_idx" ON "Session"("expiresAt");

-- CreateIndex
CREATE UNIQUE INDEX "Category_name_key" ON "Category"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Category_slug_key" ON "Category"("slug");

-- CreateIndex
CREATE INDEX "Category_isActive_idx" ON "Category"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "StorageBox_code_key" ON "StorageBox"("code");

-- CreateIndex
CREATE INDEX "StorageBox_isActive_idx" ON "StorageBox"("isActive");

-- CreateIndex
CREATE UNIQUE INDEX "Equipment_normalizedName_key" ON "Equipment"("normalizedName");

-- CreateIndex
CREATE INDEX "Equipment_categoryId_isActive_idx" ON "Equipment"("categoryId", "isActive");

-- CreateIndex
CREATE INDEX "Equipment_trackingType_stockVerified_idx" ON "Equipment"("trackingType", "stockVerified");

-- CreateIndex
CREATE INDEX "Equipment_isActive_availableQty_idx" ON "Equipment"("isActive", "availableQty");

-- CreateIndex
CREATE INDEX "StorageLocation_storageBoxId_idx" ON "StorageLocation"("storageBoxId");

-- CreateIndex
CREATE UNIQUE INDEX "StorageLocation_equipmentId_storageBoxId_key" ON "StorageLocation"("equipmentId", "storageBoxId");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_assetTag_key" ON "Asset"("assetTag");

-- CreateIndex
CREATE UNIQUE INDEX "Asset_serialNumber_key" ON "Asset"("serialNumber");

-- CreateIndex
CREATE INDEX "Asset_equipmentId_status_idx" ON "Asset"("equipmentId", "status");

-- CreateIndex
CREATE INDEX "Asset_storageBoxId_idx" ON "Asset"("storageBoxId");

-- CreateIndex
CREATE UNIQUE INDEX "EquipmentRequest_idempotencyKey_key" ON "EquipmentRequest"("idempotencyKey");

-- CreateIndex
CREATE INDEX "EquipmentRequest_memberId_status_createdAt_idx" ON "EquipmentRequest"("memberId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "EquipmentRequest_status_createdAt_idx" ON "EquipmentRequest"("status", "createdAt");

-- CreateIndex
CREATE INDEX "EquipmentRequest_equipmentId_idx" ON "EquipmentRequest"("equipmentId");

-- CreateIndex
CREATE UNIQUE INDEX "Borrowing_requestId_key" ON "Borrowing"("requestId");

-- CreateIndex
CREATE UNIQUE INDEX "Borrowing_idempotencyKey_key" ON "Borrowing"("idempotencyKey");

-- CreateIndex
CREATE INDEX "Borrowing_memberId_status_createdAt_idx" ON "Borrowing"("memberId", "status", "createdAt");

-- CreateIndex
CREATE INDEX "Borrowing_returnPolicy_status_expectedReturnDate_idx" ON "Borrowing"("returnPolicy", "status", "expectedReturnDate");

-- CreateIndex
CREATE INDEX "BorrowingItem_borrowingId_idx" ON "BorrowingItem"("borrowingId");

-- CreateIndex
CREATE INDEX "BorrowingItem_equipmentId_idx" ON "BorrowingItem"("equipmentId");

-- CreateIndex
CREATE INDEX "BorrowingItem_assetId_idx" ON "BorrowingItem"("assetId");

-- CreateIndex
CREATE UNIQUE INDEX "ReturnSubmission_idempotencyKey_key" ON "ReturnSubmission"("idempotencyKey");

-- CreateIndex
CREATE INDEX "ReturnSubmission_borrowingId_status_idx" ON "ReturnSubmission"("borrowingId", "status");

-- CreateIndex
CREATE INDEX "ReturnSubmission_status_createdAt_idx" ON "ReturnSubmission"("status", "createdAt");

-- CreateIndex
CREATE INDEX "ReturnSubmissionItem_returnSubmissionId_idx" ON "ReturnSubmissionItem"("returnSubmissionId");

-- CreateIndex
CREATE INDEX "ReturnSubmissionItem_borrowingItemId_idx" ON "ReturnSubmissionItem"("borrowingItemId");

-- CreateIndex
CREATE INDEX "ExtensionRequest_borrowingId_status_idx" ON "ExtensionRequest"("borrowingId", "status");

-- CreateIndex
CREATE INDEX "ExtensionRequest_status_createdAt_idx" ON "ExtensionRequest"("status", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "InventoryTransaction_idempotencyKey_key" ON "InventoryTransaction"("idempotencyKey");

-- CreateIndex
CREATE INDEX "InventoryTransaction_equipmentId_createdAt_idx" ON "InventoryTransaction"("equipmentId", "createdAt");

-- CreateIndex
CREATE INDEX "InventoryTransaction_actorId_createdAt_idx" ON "InventoryTransaction"("actorId", "createdAt");

-- CreateIndex
CREATE INDEX "InventoryTransaction_borrowingId_idx" ON "InventoryTransaction"("borrowingId");

-- CreateIndex
CREATE INDEX "AuditLog_entityType_entityId_createdAt_idx" ON "AuditLog"("entityType", "entityId", "createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_actorId_createdAt_idx" ON "AuditLog"("actorId", "createdAt");

-- AddForeignKey
ALTER TABLE "Session" ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipment" ADD CONSTRAINT "Equipment_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "Category"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StorageLocation" ADD CONSTRAINT "StorageLocation_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StorageLocation" ADD CONSTRAINT "StorageLocation_storageBoxId_fkey" FOREIGN KEY ("storageBoxId") REFERENCES "StorageBox"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Asset" ADD CONSTRAINT "Asset_storageBoxId_fkey" FOREIGN KEY ("storageBoxId") REFERENCES "StorageBox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentRequest" ADD CONSTRAINT "EquipmentRequest_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentRequest" ADD CONSTRAINT "EquipmentRequest_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EquipmentRequest" ADD CONSTRAINT "EquipmentRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Borrowing" ADD CONSTRAINT "Borrowing_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "EquipmentRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Borrowing" ADD CONSTRAINT "Borrowing_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Borrowing" ADD CONSTRAINT "Borrowing_issuedById_fkey" FOREIGN KEY ("issuedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BorrowingItem" ADD CONSTRAINT "BorrowingItem_borrowingId_fkey" FOREIGN KEY ("borrowingId") REFERENCES "Borrowing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BorrowingItem" ADD CONSTRAINT "BorrowingItem_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BorrowingItem" ADD CONSTRAINT "BorrowingItem_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BorrowingItem" ADD CONSTRAINT "BorrowingItem_storageBoxId_fkey" FOREIGN KEY ("storageBoxId") REFERENCES "StorageBox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnSubmission" ADD CONSTRAINT "ReturnSubmission_borrowingId_fkey" FOREIGN KEY ("borrowingId") REFERENCES "Borrowing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnSubmission" ADD CONSTRAINT "ReturnSubmission_submittedById_fkey" FOREIGN KEY ("submittedById") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnSubmission" ADD CONSTRAINT "ReturnSubmission_verifiedById_fkey" FOREIGN KEY ("verifiedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnSubmissionItem" ADD CONSTRAINT "ReturnSubmissionItem_returnSubmissionId_fkey" FOREIGN KEY ("returnSubmissionId") REFERENCES "ReturnSubmission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnSubmissionItem" ADD CONSTRAINT "ReturnSubmissionItem_borrowingItemId_fkey" FOREIGN KEY ("borrowingItemId") REFERENCES "BorrowingItem"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ReturnSubmissionItem" ADD CONSTRAINT "ReturnSubmissionItem_storageBoxId_fkey" FOREIGN KEY ("storageBoxId") REFERENCES "StorageBox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExtensionRequest" ADD CONSTRAINT "ExtensionRequest_borrowingId_fkey" FOREIGN KEY ("borrowingId") REFERENCES "Borrowing"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExtensionRequest" ADD CONSTRAINT "ExtensionRequest_memberId_fkey" FOREIGN KEY ("memberId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ExtensionRequest" ADD CONSTRAINT "ExtensionRequest_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryTransaction" ADD CONSTRAINT "InventoryTransaction_equipmentId_fkey" FOREIGN KEY ("equipmentId") REFERENCES "Equipment"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryTransaction" ADD CONSTRAINT "InventoryTransaction_assetId_fkey" FOREIGN KEY ("assetId") REFERENCES "Asset"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryTransaction" ADD CONSTRAINT "InventoryTransaction_fromBoxId_fkey" FOREIGN KEY ("fromBoxId") REFERENCES "StorageBox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryTransaction" ADD CONSTRAINT "InventoryTransaction_toBoxId_fkey" FOREIGN KEY ("toBoxId") REFERENCES "StorageBox"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryTransaction" ADD CONSTRAINT "InventoryTransaction_borrowingId_fkey" FOREIGN KEY ("borrowingId") REFERENCES "Borrowing"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryTransaction" ADD CONSTRAINT "InventoryTransaction_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "EquipmentRequest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "InventoryTransaction" ADD CONSTRAINT "InventoryTransaction_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_actorId_fkey" FOREIGN KEY ("actorId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SystemSetting" ADD CONSTRAINT "SystemSetting_updatedById_fkey" FOREIGN KEY ("updatedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;


-- Database-level inventory integrity & anti-duplicate stock constraints
ALTER TABLE "Equipment"
  ADD CONSTRAINT "Equipment_non_negative_quantities_chk" CHECK (
    "totalVerifiedQty" >= 0 AND
    "availableQty" >= 0 AND
    "issuedQty" >= 0 AND
    "projectAllocatedQty" >= 0 AND
    "damagedQty" >= 0 AND
    "lostQty" >= 0 AND
    "underRepairQty" >= 0 AND
    "minStockThreshold" >= 0
  ),
  ADD CONSTRAINT "Equipment_verified_conservation_chk" CHECK (
    "stockVerified" = false OR (
      "totalVerifiedQty" = "availableQty" + "issuedQty" + "projectAllocatedQty" + "damagedQty" + "lostQty" + "underRepairQty"
    )
  );

ALTER TABLE "StorageLocation"
  ADD CONSTRAINT "StorageLocation_non_negative_qty_chk" CHECK ("quantityAvailable" >= 0);

ALTER TABLE "EquipmentRequest"
  ADD CONSTRAINT "EquipmentRequest_positive_qty_chk" CHECK ("requestedQty" > 0);

ALTER TABLE "BorrowingItem"
  ADD CONSTRAINT "BorrowingItem_quantities_chk" CHECK (
    "quantityIssued" > 0 AND
    "quantityReturned" >= 0 AND
    "quantityDamaged" >= 0 AND
    "quantityLost" >= 0 AND
    "outstandingQuantity" >= 0 AND
    "outstandingQuantity" = "quantityIssued" - "quantityReturned" - "quantityDamaged" - "quantityLost"
  );

CREATE UNIQUE INDEX "BorrowingItem_active_asset_unique_idx"
  ON "BorrowingItem"("assetId")
  WHERE "assetId" IS NOT NULL AND "outstandingQuantity" > 0;

ALTER TABLE "ReturnSubmissionItem"
  ADD CONSTRAINT "ReturnSubmissionItem_quantities_chk" CHECK (
    "quantityReturned" >= 0 AND
    "quantityDamaged" >= 0 AND
    "quantityLost" >= 0 AND
    ("quantityReturned" + "quantityDamaged" + "quantityLost") > 0
  );
