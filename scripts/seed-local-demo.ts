/** Realistic synthetic catalog and stock. Dedicated, guarded localhost database only.
 * Existing demo records are not overwritten; a successful seed is run once. */
import { randomUUID } from "node:crypto";
import { getPrisma } from "../src/lib/db/prisma";
import { createCategory } from "../src/services/category.service";
import { createStorageBox, getStorageBoxById } from "../src/services/storage-box.service";
import { createEquipment, getEquipmentById } from "../src/services/equipment.service";
import { adjustStock, transferStock } from "../src/services/stock.service";
import { createAsset, updateAsset, verifyAssetStock } from "../src/services/asset.service";
import { verifyBox } from "../src/services/box-verification.service";
import type { SessionUser } from "../src/types/domain";
import { assertIsolatedTestDatabase } from "./local-test-boundary";

const marker = "localDemo.inventory.v1";
const sample = "Synthetic sample for isolated local testing. ";
const categories = [
  ["Controllers", "demo-controllers"], ["Sensors", "demo-sensors"], ["Motion & mechanical", "demo-motion"],
  ["Prototyping", "demo-prototyping"], ["Test instruments", "demo-instruments"], ["Power & connectivity", "demo-power"],
] as const;
const boxes = [
  ["DEMO-A01", "Controller cabinet", "Demo lab · Rack A, shelf 1"],
  ["DEMO-A02", "Sensor drawers", "Demo lab · Rack A, shelf 2"],
  ["DEMO-B01", "Motor and servo storage", "Demo lab · Rack B, shelf 1"],
  ["DEMO-B02", "Project assembly bins", "Demo lab · Rack B, shelf 2"],
  ["DEMO-C01", "Bench instruments", "Demo lab · Locked test bench"],
  ["DEMO-C02", "Power and repair shelf", "Demo lab · Rack C, shelf 2"],
] as const;
const bulk = [
  { name: "Arduino Uno R3", category: 0, description: "Microcontroller development boards.", threshold: 5, counts: [[0,18],[3,6]] },
  { name: "ESP32 development board", category: 0, description: "Wireless microcontroller boards for student projects.", threshold: 5, counts: [[0,11]] },
  { name: "HC-SR04 distance sensor", category: 1, description: "Ultrasonic ranging sensors for educational robots.", threshold: 8, counts: [[1,28],[3,4]] },
  { name: "IR line-tracking module", category: 1, description: "Reflectance sensor boards.", threshold: 5, counts: [[1,3]] },
  { name: "SG90 micro servo", category: 2, description: "Small actuator for model mechanisms.", threshold: 6, counts: [[2,14],[3,5]] },
  { name: "DC geared motor", category: 2, description: "Low-voltage motor for educational rover chassis.", threshold: 4, counts: [[2,9]] },
  { name: "Solderless breadboard", category: 3, description: "Reusable circuit prototyping boards.", threshold: 8, counts: [[3,22]] },
  { name: "Jumper wire set", category: 3, description: "Mixed connector sets.", threshold: 5, counts: [[3,16]] },
  { name: "USB-C programming cable", category: 5, description: "Lab programming and power leads.", threshold: 6, counts: [[5,13]] },
  { name: "Motor driver module", category: 2, description: "Catalog entry awaiting sample verification.", threshold: 4, counts: [] },
] as const;
const individual = [
  { name: "Digital multimeter", category: 4, description: "Individually identified bench meter.", tags: [["DEMO-DMM-001","GOOD",4],["DEMO-DMM-002","EXCELLENT",4],["DEMO-DMM-003","DAMAGED",5]] },
  { name: "Digital oscilloscope", category: 4, description: "Individually identified laboratory instrument.", tags: [["DEMO-OSC-001","GOOD",4],["DEMO-OSC-002","FAIR",4]] },
  { name: "Bench power supply", category: 5, description: "Individually identified adjustable supply.", tags: [["DEMO-PSU-001","EXCELLENT",4],["DEMO-PSU-002","GOOD",5]] },
] as const;

async function main() {
  assertIsolatedTestDatabase(process.env);
  const prisma = getPrisma();
  try {
    if (await prisma.systemSetting.findUnique({ where: { key: marker } })) { console.log("Sample inventory is already installed. Existing test data left unchanged."); return; }
    const admin = await prisma.user.findUnique({ where: { email: "admin@robotics.test" } });
    if (!admin || admin.role !== "ADMIN" || admin.status !== "ACTIVE") throw new Error("Active isolated test administrator required.");
    const actor: SessionUser = { id: admin.id, email: admin.email, fullName: admin.fullName, emailVerified: true, role: "admin", status: "active", studentId: admin.studentId, photoUrl: admin.photoUrl };
    const categoryIds: string[] = [];
    for (const [label,slug] of categories) {
      const existing = await prisma.category.findUnique({ where: { slug } });
      if (existing && !existing.description?.startsWith(sample)) throw new Error("A demo category identifier is already used by another record.");
      categoryIds.push(existing?.id ?? (await createCategory(actor, { name: `Demo · ${label}`, slug, description: sample + label })).id);
    }
    const boxIds: string[] = [];
    for (const [code,name,physicalLocation] of boxes) {
      const existing = await prisma.storageBox.findUnique({ where: { code } });
      if (existing && !existing.description?.startsWith(sample)) throw new Error("A demo box identifier is already used by another record.");
      boxIds.push(existing?.id ?? (await createStorageBox(actor, { name, code, physicalLocation, description: sample + name })).id);
    }
    const freshIds: string[] = [];
    for (const spec of bulk) {
      const name = `${spec.name} (Demo)`;
      const existing = await prisma.equipment.findUnique({ where: { normalizedName: name.toLowerCase() } });
      if (existing) {
        if (!existing.description?.startsWith(sample)) throw new Error("A demo equipment name is already used by another record.");
        continue; // Never overwrite existing test edits.
      }
      const item = await createEquipment(actor, { name, description: sample + spec.description, categoryId: categoryIds[spec.category]!, trackingType: "QUANTITY", unit: spec.name === "Jumper wire set" ? "sets" : "pcs", minStockThreshold: spec.threshold });
      freshIds.push(item.id);
      if (spec.counts.length) await adjustStock(actor, item.id, { mode: "verify", confirmedComplete: true, locations: spec.counts.map(([box,count]) => ({ storageBoxId: boxIds[box]!, quantity: count })), reason: "Demo physical opening count (synthetic).", idempotencyKey: randomUUID() });
      if (spec.name === "Arduino Uno R3") await transferStock(actor, { equipmentId: item.id, fromBoxId: boxIds[0]!, toBoxId: boxIds[3]!, quantity: 2, expectedFromQuantity: 18, expectedToQuantity: 6, reason: "Demo transfer to assembly shelf (synthetic).", idempotencyKey: randomUUID() });
      if (spec.name === "HC-SR04 distance sensor") await adjustStock(actor, item.id, { mode: "adjust", storageBoxId: boxIds[1]!, expectedQuantity: 28, quantity: 30, reason: "Demo recount found two additional sensors (synthetic).", idempotencyKey: randomUUID() });
    }
    for (const spec of individual) {
      const name = `${spec.name} (Demo)`;
      const existing = await prisma.equipment.findUnique({ where: { normalizedName: name.toLowerCase() } });
      if (existing) {
        if (!existing.description?.startsWith(sample)) throw new Error("A demo equipment name is already used by another record.");
        continue;
      }
      const item = await createEquipment(actor, { name, description: sample + spec.description, categoryId: categoryIds[spec.category]!, trackingType: "INDIVIDUAL", unit: "pcs", minStockThreshold: 1 });
      freshIds.push(item.id);
      for (const [assetTag,condition,box] of spec.tags) await createAsset(actor, { equipmentId: item.id, assetTag, serialNumber: assetTag + "-SN", condition, storageBoxId: boxIds[box]!, notes: sample.trim(), physicallyPresent: true, reason: "Demo physical asset registration (synthetic).", idempotencyKey: randomUUID() });
      const detail = await getEquipmentById(item.id, true);
      await verifyAssetStock(actor, item.id, { expectedAssets: detail.assets.map(a => ({ id: a.id, updatedAt: a.updatedAt })), confirmedComplete: true, reason: "Demo full serialized-asset verification (synthetic).", idempotencyKey: randomUUID() });
      if (spec.name === "Bench power supply") {
        const latest = await getEquipmentById(item.id, true);
        const a = latest.assets.find(a => a.assetTag === "DEMO-PSU-002")!;
        await updateAsset(actor, a.id, { assetTag: a.assetTag, serialNumber: a.serialNumber, condition: a.condition, storageBoxId: boxIds[5]!, notes: sample + "Awaiting bench test.", status: "UNDER_REPAIR", expectedUpdatedAt: a.updatedAt, reason: "Demo maintenance state (synthetic).", idempotencyKey: randomUUID() });
      }
    }
    // Certify only new untouched sample boxes that contain verified bulk records.
    for (const id of boxIds.slice(0,2)) {
      const box = await getStorageBoxById(id, true);
      if (box.quantityVerificationStatus === "UNVERIFIED" && box.locations.length > 0 && box.locations.every(loc => loc.stockVerified && freshIds.includes(loc.equipmentId))) {
        await verifyBox(actor, id, { expectedUpdatedAt: box.updatedAt, confirmedComplete: true, reason: "Demo whole-box quantity check (synthetic)." });
      }
    }
    await prisma.systemSetting.create({ data: { key: marker, value: { synthetic: true, seededAt: new Date().toISOString() }, updatedById: admin.id } });
    console.log(`Sample dataset ready: ${freshIds.length} newly created equipment types, ${boxes.length} sample boxes, ${categories.length} sample categories. All data stays in the isolated test database.`);
  } finally { await prisma.$disconnect(); }
}
main().catch(error => { console.error(error instanceof Error ? error.message : "Demo seed failed."); process.exitCode = 1; });
