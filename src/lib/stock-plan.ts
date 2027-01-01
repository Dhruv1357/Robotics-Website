import type { AdjustStockInput, TransferStockInput } from "@/schemas/stock";
import { ConflictError, ValidationError } from "@/lib/errors";

export type StockLocation = { storageBoxId: string; quantityAvailable: number; stockVerified: boolean };
export type QuantityState = {
  stockVerified: boolean; totalVerifiedQty: number; availableQty: number;
  issuedQty: number; projectAllocatedQty: number; damagedQty: number; lostQty: number; underRepairQty: number;
  locations: StockLocation[];
};
export type StockOperation = AdjustStockInput | (TransferStockInput & { mode: "transfer" });

const MAX = 1_000_000;
export const otherStock = (s: QuantityState) => s.issuedQty + s.projectAllocatedQty + s.damagedQty + s.lostQty + s.underRepairQty;
const sum = (locations: StockLocation[]) => locations.reduce((n, loc) => n + loc.quantityAvailable, 0);

export function assertStockInvariant(state: QuantityState) {
  const { locations, stockVerified, totalVerifiedQty, availableQty } = state;
  if (new Set(locations.map(x => x.storageBoxId)).size !== locations.length ||
      [totalVerifiedQty, availableQty, state.issuedQty, state.projectAllocatedQty, state.damagedQty, state.lostQty, state.underRepairQty,
        ...locations.map(x => x.quantityAvailable)].some(n => !Number.isSafeInteger(n) || n < 0)) {
    throw new ConflictError("Existing stock is inconsistent. Resolve the stock records before changing quantities.");
  }
  if (stockVerified && (locations.some(x => !x.stockVerified) ||
      sum(locations) !== availableQty || totalVerifiedQty !== availableQty + otherStock(state))) {
    throw new ConflictError("Verified counts do not reconcile. Resolve the discrepancy before changing stock.");
  }
  if (!stockVerified && (totalVerifiedQty !== 0 || availableQty !== 0 || otherStock(state) !== 0 ||
    locations.some(x => x.quantityAvailable !== 0 || x.stockVerified))) {
    throw new ConflictError("Unverified equipment has existing counts. Resolve the discrepancy before verification.");
  }
}

export function planStockChange(state: QuantityState, operation: StockOperation) {
  assertStockInvariant(state);
  const locations = new Map(state.locations.map(row => [row.storageBoxId, { ...row }]));
  const set = (storageBoxId: string, quantityAvailable: number) => {
    if (!Number.isInteger(quantityAvailable) || quantityAvailable < 0 || quantityAvailable > MAX) {
      throw new ValidationError("Location quantity must be a whole number between 0 and 1,000,000.");
    }
    locations.set(storageBoxId, { storageBoxId, quantityAvailable, stockVerified: true });
  };
  const current = (id: string) => locations.get(id)?.quantityAvailable ?? null;
  const expected = (id: string, quantity: number | null) => {
    if (current(id) !== quantity) throw new ConflictError("Stock changed since you opened this page. Refresh and recount before retrying.");
  };
  if (operation.mode === "verify") {
    if (state.stockVerified) throw new ConflictError("Stock is already verified. Use a count correction instead.");
    if (locations.size && [...locations.keys()].some(id => !operation.locations.some(x => x.storageBoxId === id))) {
      throw new ValidationError("Include every existing storage location in the complete count.");
    }
    if (new Set(operation.locations.map(x => x.storageBoxId)).size !== operation.locations.length) {
      throw new ValidationError("Do not repeat a storage box.");
    }
    for (const loc of operation.locations) set(loc.storageBoxId, loc.quantity);
  } else {
    if (!state.stockVerified) throw new ConflictError("First verify the complete physical stock.");
    if (operation.mode === "adjust") {
      expected(operation.storageBoxId, operation.expectedQuantity);
      if (current(operation.storageBoxId) === operation.quantity) throw new ValidationError("The count has not changed.");
      set(operation.storageBoxId, operation.quantity);
    } else {
      if (operation.fromBoxId === operation.toBoxId) throw new ValidationError("Choose two different boxes.");
      expected(operation.fromBoxId, operation.expectedFromQuantity);
      expected(operation.toBoxId, operation.expectedToQuantity);
      if (!Number.isInteger(operation.quantity) || operation.quantity < 1 || current(operation.fromBoxId) === null ||
          operation.quantity > operation.expectedFromQuantity) throw new ValidationError("There is insufficient verified stock in the source box.");
      set(operation.fromBoxId, operation.expectedFromQuantity - operation.quantity);
      set(operation.toBoxId, (operation.expectedToQuantity ?? 0) + operation.quantity);
    }
  }
  const nextLocations = [...locations.values()].sort((a,b) => a.storageBoxId.localeCompare(b.storageBoxId));
  const availableQty = sum(nextLocations);
  const totalVerifiedQty = availableQty + otherStock(state);
  if (totalVerifiedQty > MAX) throw new ValidationError("Total stock exceeds the supported limit of 1,000,000.");
  const delta = availableQty - state.availableQty;
  const action = operation.mode === "verify" ? "STOCK_VERIFIED" : operation.mode === "transfer" ? "STOCK_TRANSFERRED" :
    delta > 0 ? "STOCK_ADDED" : delta < 0 ? "STOCK_REMOVED" : "INVENTORY_CORRECTION";
  const after = { ...state, stockVerified: true, availableQty, totalVerifiedQty, locations: nextLocations };
  assertStockInvariant(after);
  return { action, delta, after } as const;
}
