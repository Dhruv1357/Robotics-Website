import { ConflictError, ValidationError } from "@/lib/errors";
import type { AssetCondition, AssetStatus } from "@prisma/client";

export function countAssets(assets: readonly { status: AssetStatus }[]) {
  const counts = { totalVerifiedQty: 0, availableQty: 0, issuedQty: 0, projectAllocatedQty: 0, damagedQty: 0, lostQty: 0, underRepairQty: 0 };
  for (const asset of assets) {
    if (asset.status === "UNVERIFIED" || asset.status === "RETIRED") continue;
    counts.totalVerifiedQty++;
    if (asset.status === "AVAILABLE") counts.availableQty++;
    else if (asset.status === "DAMAGED") counts.damagedQty++;
    else if (asset.status === "LOST") counts.lostQty++;
    else if (asset.status === "UNDER_REPAIR") counts.underRepairQty++;
    else if (asset.status === "ISSUED") counts.issuedQty++;
  }
  return counts;
}
export function checkAssetPlacement(status: AssetStatus, condition: AssetCondition, boxId: string | null) {
  if (status === "ISSUED") throw new ConflictError("Issued assets are managed through borrowing.");
  if (status === "AVAILABLE" && condition === "DAMAGED") throw new ValidationError("A damaged asset cannot be marked available.");
  if (status === "DAMAGED" && condition !== "DAMAGED") throw new ValidationError("Damaged status requires a damaged condition.");
  if (["LOST", "RETIRED"].includes(status)) {
    if (boxId !== null) throw new ValidationError("Lost or retired assets must not have a storage box.");
  } else if (!boxId) throw new ValidationError("Select the physical storage box for this asset.");
}
