import { getPrisma, isDatabaseConfigured } from "@/lib/db/prisma";
import type { SessionUser } from "@/types/domain";

if (typeof window !== "undefined") {
  throw new Error("Dashboard service must never be imported in client code.");
}

export interface AttentionEquipmentItem {
  id: string;
  name: string;
  categoryName: string;
  trackingType: "QUANTITY" | "INDIVIDUAL";
  stockVerified: boolean;
  availableQty: number;
  minStockThreshold: number;
  unit: string;
}

export interface DashboardActivityItem {
  id: string;
  action: string;
  entityType: string;
  entityId: string;
  reason: string | null;
  actorName: string | null;
  createdAt: string;
}

export interface OperationsDashboardData {
  kind: "operations";
  totalEquipmentItems: number;
  unverifiedEquipmentCount: number;
  verifiedAvailableQty: number;
  issuedQty: number;
  pendingRequests: number;
  overdueBorrowings: number;
  activeStorageBoxes: number;
  activeCategories: number;
  totalUsersCount: number | null;
  attentionItems: AttentionEquipmentItem[];
  recentActivity: DashboardActivityItem[];
}

export interface MemberDashboardData {
  kind: "member";
  myActiveBorrowings: number;
  myPendingRequests: number;
  myOverdueItems: number;
  activeEquipmentCount: number;
  activeStorageBoxesCount: number;
  myRecentActivity: Array<{
    id: string;
    label: string;
    status: string;
    createdAt: string;
  }>;
}

export type DashboardSummary = OperationsDashboardData | MemberDashboardData;

export async function getDashboardSummary(
  user: SessionUser
): Promise<DashboardSummary> {
  if (!isDatabaseConfigured()) {
    if (user.role === "member") {
      return {
        kind: "member",
        myActiveBorrowings: 0,
        myPendingRequests: 0,
        myOverdueItems: 0,
        activeEquipmentCount: 0,
        activeStorageBoxesCount: 0,
        myRecentActivity: [],
      };
    }
    return {
      kind: "operations",
      totalEquipmentItems: 0,
      unverifiedEquipmentCount: 0,
      verifiedAvailableQty: 0,
      issuedQty: 0,
      pendingRequests: 0,
      overdueBorrowings: 0,
      activeStorageBoxes: 0,
      activeCategories: 0,
      totalUsersCount: user.role === "admin" ? 0 : null,
      attentionItems: [],
      recentActivity: [],
    };
  }

  const prisma = getPrisma();
  const now = new Date();

  if (user.role === "member") {
    const [
      myActiveBorrowings,
      myPendingRequests,
      myOverdueItems,
      activeEquipmentCount,
      activeStorageBoxesCount,
      recentRequests,
      recentBorrowings,
    ] = await Promise.all([
      prisma.borrowing.count({
        where: {
          memberId: user.id,
          status: { in: ["ACTIVE", "PARTIALLY_RETURNED", "ALLOCATED"] },
        },
      }),
      prisma.equipmentRequest.count({
        where: {
          memberId: user.id,
          status: "PENDING",
        },
      }),
      prisma.borrowing.count({
        where: {
          memberId: user.id,
          returnPolicy: "RETURN_EXPECTED",
          status: { in: ["ACTIVE", "PARTIALLY_RETURNED"] },
          expectedReturnDate: { lt: now },
        },
      }),
      prisma.equipment.count({ where: { isActive: true } }),
      prisma.storageBox.count({ where: { isActive: true } }),
      prisma.equipmentRequest.findMany({
        where: { memberId: user.id },
        orderBy: { createdAt: "desc" },
        take: 4,
        select: {
          id: true,
          status: true,
          createdAt: true,
          equipment: { select: { name: true } },
        },
      }),
      prisma.borrowing.findMany({
        where: { memberId: user.id },
        orderBy: { createdAt: "desc" },
        take: 4,
        select: {
          id: true,
          status: true,
          purpose: true,
          createdAt: true,
        },
      }),
    ]);

    const combined = [
      ...recentRequests.map((req) => ({
        id: `req-${req.id}`,
        label: `Request: ${req.equipment.name}`,
        status: req.status,
        createdAt: req.createdAt.toISOString(),
      })),
      ...recentBorrowings.map((bor) => ({
        id: `bor-${bor.id}`,
        label: `Borrowing: ${bor.purpose}`,
        status: bor.status,
        createdAt: bor.createdAt.toISOString(),
      })),
    ]
      .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1))
      .slice(0, 5);

    return {
      kind: "member",
      myActiveBorrowings,
      myPendingRequests,
      myOverdueItems,
      activeEquipmentCount,
      activeStorageBoxesCount,
      myRecentActivity: combined,
    };
  }

  const [
    totalEquipmentItems,
    unverifiedEquipmentCount,
    verifiedAgg,
    issuedAgg,
    pendingRequests,
    overdueBorrowings,
    activeStorageBoxes,
    activeCategories,
    totalUsersCount,
    activeEquipmentList,
    recentLogs,
  ] = await Promise.all([
    prisma.equipment.count({ where: { isActive: true } }),
    prisma.equipment.count({
      where: { isActive: true, stockVerified: false },
    }),
    prisma.equipment.aggregate({
      where: { isActive: true, stockVerified: true },
      _sum: { availableQty: true },
    }),
    prisma.equipment.aggregate({
      where: { isActive: true },
      _sum: { issuedQty: true, projectAllocatedQty: true },
    }),
    prisma.equipmentRequest.count({ where: { status: "PENDING" } }),
    prisma.borrowing.count({
      where: {
        returnPolicy: "RETURN_EXPECTED",
        status: { in: ["ACTIVE", "PARTIALLY_RETURNED"] },
        expectedReturnDate: { lt: now },
      },
    }),
    prisma.storageBox.count({ where: { isActive: true } }),
    prisma.category.count({ where: { isActive: true } }),
    user.role === "admin" ? prisma.user.count() : Promise.resolve(null),
    prisma.equipment.findMany({
      where: { isActive: true },
      orderBy: [{ stockVerified: "asc" }, { availableQty: "asc" }, { name: "asc" }],
      take: 25,
      select: {
        id: true,
        name: true,
        trackingType: true,
        stockVerified: true,
        availableQty: true,
        minStockThreshold: true,
        unit: true,
        category: { select: { name: true } },
      },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 6,
      select: {
        id: true,
        action: true,
        entityType: true,
        entityId: true,
        reason: true,
        createdAt: true,
        actor: { select: { fullName: true } },
      },
    }),
  ]);

  const attentionItems: AttentionEquipmentItem[] = activeEquipmentList
    .filter(
      (item) =>
        !item.stockVerified ||
        (item.stockVerified && item.availableQty <= item.minStockThreshold)
    )
    .slice(0, 6)
    .map((item) => ({
      id: item.id,
      name: item.name,
      categoryName: item.category.name,
      trackingType: item.trackingType,
      stockVerified: item.stockVerified,
      availableQty: item.availableQty,
      minStockThreshold: item.minStockThreshold,
      unit: item.unit,
    }));

  const issuedQty =
    (issuedAgg._sum.issuedQty ?? 0) +
    (issuedAgg._sum.projectAllocatedQty ?? 0);

  return {
    kind: "operations",
    totalEquipmentItems,
    unverifiedEquipmentCount,
    verifiedAvailableQty: verifiedAgg._sum.availableQty ?? 0,
    issuedQty,
    pendingRequests,
    overdueBorrowings,
    activeStorageBoxes,
    activeCategories,
    totalUsersCount,
    attentionItems,
    recentActivity: recentLogs.map((log) => ({
      id: log.id,
      action: log.action,
      entityType: log.entityType,
      entityId: log.entityId,
      reason: log.reason,
      actorName: log.actor?.fullName ?? null,
      createdAt: log.createdAt.toISOString(),
    })),
  };
}
