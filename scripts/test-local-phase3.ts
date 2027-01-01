/** Live HTTP and PostgreSQL integration checks. Never targets Neon or a hosted app.
 * Generates distinct ephemeral records and cleans only those owned by this run. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { getPrisma } from "../src/lib/db/prisma";
import { assertIsolatedTestDatabase } from "./local-test-boundary";
import type { EquipmentDetailDto } from "../src/services/equipment.service";
import type { StorageBoxDetailDto } from "../src/services/storage-box.service";

const origin = "http://127.0.0.1:3417";
const runId = "QA-" + randomUUID().slice(0,8).toUpperCase();
const reason = "Isolated QA physical count " + runId;
const meta = () => ({ reason, idempotencyKey: randomUUID() });
let checks = 0;
const check = (condition: unknown, label: string) => { assert.ok(condition, label); checks++; console.log("PASS",label); };
const ids = { equipment: [] as string[], boxes: [] as string[], categories: [] as string[] };
const cookies: string[] = [];
async function http(path: string, cookie = "", method = "GET", payload?: unknown, requestOrigin = origin) {
  const response = await fetch(origin + path, { method, headers: { origin: requestOrigin, cookie, "Content-Type": "application/json" },
    ...(payload === undefined ? {} : { body: JSON.stringify(payload) }), redirect:"manual", signal:AbortSignal.timeout(30000) });
  const data = await response.json().catch(() => ({}));
  return { status: response.status, data, cookie: response.headers.get("set-cookie")?.split(";")[0] };
}
async function login(role: string) {
  const res = await http("/api/auth/dev-login", "", "POST", { email: role + "@robotics.test" });
  check(res.status === 200 && res.cookie, role + " local login");
  cookies.push(res.cookie!); return res.cookie!;
}
async function main() {
  assertIsolatedTestDatabase(process.env);
  if (process.env.APP_BASE_URL !== origin) throw new Error("Refusing nonlocal app target");
  const prisma = getPrisma();
  try {
    const health = await http("/api/health");
    check(health.status === 200 && health.data.phase === 3 && health.data.databaseConnected, "Phase 3 local application connected");
    const admin = await login("admin"), coord = await login("coordinator"), member = await login("member");
    const category = await http("/api/categories",admin,"POST",{ name: runId, slug:runId.toLowerCase(),description: "Ephemeral integration fixture" });
    check(category.status===201,"create temporary category"); ids.categories.push(category.data.category.id);
    const catId=category.data.category.id;
    async function box(suffix: string) {
      const res = await http("/api/storage-boxes",coord,"POST",{code:runId+"-"+suffix,name:"QA temporary "+suffix,physicalLocation:"Isolated QA shelf"});
      check(res.status===201,"create temporary box "+suffix); ids.boxes.push(res.data.storageBox.id); return res.data.storageBox.id as string;
    }
    const A=await box("A"), B=await box("B"), C=await box("C");
    check((await http("/api/storage-boxes/"+C,coord,"PATCH",{isActive:false})).status===200,"inactive destination fixture");
    async function equipment(suffix:string,type:"QUANTITY"|"INDIVIDUAL") {
      const res=await http("/api/equipment",coord,"POST",{name:runId+" "+suffix,categoryId:catId,trackingType:type,unit:"pcs",minStockThreshold:2});
      check(res.status===201,"create "+type+" fixture "+suffix); ids.equipment.push(res.data.equipment.id); return res.data.equipment.id as string;
    }
    const q=await equipment("bulk","QUANTITY"), individual=await equipment("serialized","INDIVIDUAL"), q2=await equipment("rollback","QUANTITY");
    const adj=(id:string,cookie:string,payload:unknown) => http("/api/equipment/"+id+"/adjust-stock",cookie,"POST",payload);
    const detail=async(id:string):Promise<EquipmentDetailDto> => {
      const res=await http("/api/equipment/"+id,coord); assert.equal(res.status,200); return res.data.equipment;
    };
    const boxDetail=async(id:string):Promise<StorageBoxDetailDto> => {
      const res=await http("/api/storage-boxes/"+id,coord); assert.equal(res.status,200); return res.data.storageBox;
    };
    const init={ ...meta(),mode:"verify",confirmedComplete:true,locations:[{storageBoxId:A,quantity:12},{storageBoxId:B,quantity:3}] };
    check((await adj(q,"",init)).status===401,"unauthenticated stock mutation denied");
    check((await adj(q,member,init)).status===403,"Member cannot mutate stock");
    check((await http("/api/equipment/"+q+"/adjust-stock",coord,"POST",init,"https://example.invalid")).status===403,"cross-origin stock mutation denied");
    check((await adj(q,coord,{...init,locations:[{storageBoxId:A,quantity:12},{storageBoxId:C,quantity:3}]})).status===422,"inactive box rejects entire verification");
    check(!(await detail(q)).stockVerified && await prisma.storageLocation.count({where:{equipmentId:q}})===0,"rejected verification leaves all rows unchanged");
    const verified=await adj(q,coord,init);
    check(verified.status===200,"verify physical multi-box count");
    check((await adj(q,coord,init)).data.replayed===true,"same request key replays without double count");
    check((await adj(q,coord,{...init,reason:"Different request"})).status===409,"reused key with different payload rejected");
    let d=await detail(q);
    check(d.stockVerified && d.availableQty===15 && d.totalVerifiedQty===15 && d.locations.reduce((n,x)=>n+x.quantityAvailable,0)===15,"verified balance reconciles");
    const b=await boxDetail(A);
    check((await http("/api/storage-boxes/"+A+"/verify",member,"POST",{expectedUpdatedAt:b.updatedAt,confirmedComplete:true,reason})).status===403,"Member cannot certify box");
    check((await http("/api/storage-boxes/"+A+"/verify",coord,"POST",{expectedUpdatedAt:b.updatedAt,confirmedComplete:true,reason})).status===200,"certify whole box");
    check((await boxDetail(A)).quantityVerificationStatus==="VERIFIED","box certification persisted");
    const transfer=(input:unknown,cookie=coord)=>http("/api/storage-boxes/transfer",cookie,"POST",input);
    const move={...meta(),equipmentId:q,fromBoxId:A,toBoxId:B,quantity:5,expectedFromQuantity:12,expectedToQuantity:3};
    check((await transfer({...move,quantity:13})).status===422,"insufficient source stock rejected");
    check((await transfer({...move,toBoxId:A})).status===422,"same-box transfer rejected");
    check((await transfer(move,member)).status===403,"Member cannot transfer");
    const concurrent=await Promise.all([transfer(move),transfer({...move,idempotencyKey:randomUUID(),quantity:6})]);
    check(concurrent.map(x=>x.status).sort().join(",")==="200,409","concurrent stale transfer: exactly one commits");
    d=await detail(q);
    check(d.availableQty===15 && d.locations.reduce((n,x)=>n+x.quantityAvailable,0)===15 && d.locations.every(x=>x.quantityAvailable>=0),"atomic transfer conserves stock");
    check((await boxDetail(A)).quantityVerificationStatus==="UNVERIFIED","movement invalidates whole-box certificate");
    check((await http("/api/storage-boxes/"+A+"/verify",coord,"POST",{expectedUpdatedAt:b.updatedAt,confirmedComplete:true,reason})).status===409,"stale box certificate rejected");
    const old=d.locations.find(loc=>loc.storageBoxId===A)!.quantityAvailable;
    const correction={...meta(),mode:"adjust",storageBoxId:A,quantity:old+2,expectedQuantity:old};
    check((await adj(q,coord,correction)).status===200,"physical count correction succeeds");
    check((await adj(q,coord,{...correction,idempotencyKey:randomUUID(),quantity:old+4})).status===409,"stale correction rejected");
    d=await detail(q);
    check(d.availableQty===17 && d.totalVerifiedQty===17 && d.locations.reduce((n,x)=>n+x.quantityAvailable,0)===17,"correction reconciles verified aggregate");
    check((await http("/api/equipment/"+q,coord,"PATCH",{trackingType:"INDIVIDUAL"})).status===409,"tracking type cannot change after stock");
    check((await http("/api/equipment/"+q,coord,"PATCH",{isActive:false})).status===409,"stocked equipment cannot be deactivated");
    check((await http("/api/storage-boxes/"+A,coord,"PATCH",{isActive:false})).status===409,"occupied box cannot be deactivated");
    // Two competing operations use a key on separate equipment; one ledger write
    // must lose, leaving its stock transaction entirely rolled back.
    const clash=randomUUID();
    const r1={...meta(),idempotencyKey:clash,mode:"adjust",storageBoxId:B,quantity:d.locations.find(x=>x.storageBoxId===B)!.quantityAvailable+1,expectedQuantity:d.locations.find(x=>x.storageBoxId===B)!.quantityAvailable};
    const r2={...meta(),idempotencyKey:clash,mode:"verify",confirmedComplete:true,locations:[{storageBoxId:B,quantity:20}]};
    const pair=await Promise.all([adj(q,coord,r1),adj(q2,coord,r2)]);
    check(pair.map(x=>x.status).sort().join(",")==="200,409","competing idempotency key permits only one transaction");
    const finalQ=await detail(q), finalQ2=await detail(q2);
    check(pair[0]!.status===200 ? finalQ.availableQty===18 && !finalQ2.stockVerified && finalQ2.locations.length===0 : finalQ.availableQty===17 && finalQ2.availableQty===20,"losing transaction did not leak a count or location");
    check(await prisma.inventoryTransaction.count({where:{idempotencyKey:clash}})===1,"exactly one ledger record for competing key");
    const assetPayload=(tag:string,equipmentId=individual,box=A,condition="GOOD")=>({...meta(),equipmentId,assetTag:runId+"-"+tag,serialNumber:runId+"-SN-"+tag,storageBoxId:box,condition,notes:null,physicallyPresent:true});
    check((await http("/api/assets",member,"POST",assetPayload("M"))).status===403,"Member cannot register assets");
    check((await http("/api/assets",coord,"POST",assetPayload("Q",q))).status===409,"quantity equipment rejects individual asset");
    const valid=assetPayload("ONE"), damaged=assetPayload("TWO",individual,B,"DAMAGED");
    check((await http("/api/assets",coord,"POST",valid)).status===200,"register first physical asset");
    check((await http("/api/assets",coord,"POST",valid)).data.replayed===true,"asset registration idempotent");
    check((await http("/api/assets",coord,"POST",{...valid,idempotencyKey:randomUUID()})).status===409,"duplicate tag and serial rejected");
    check((await http("/api/assets",coord,"POST",damaged)).status===200,"register damaged sample asset");
    let ad=await detail(individual);
    check(!ad.stockVerified && ad.assets.length===2 && ad.assets.every(a=>a.status==="UNVERIFIED") && ad.availableQty===0,"registered assets stay unknown until full verification");
    const verify={...meta(),confirmedComplete:true,expectedAssets:ad.assets.map(a=>({id:a.id,updatedAt:a.updatedAt}))};
    check((await http("/api/equipment/"+individual+"/verify-assets",coord,"POST",{...verify,expectedAssets:[]})).status===409,"stale asset list rejected");
    check((await http("/api/equipment/"+individual+"/verify-assets",coord,"POST",verify)).status===200,"verify complete serialized stock");
    ad=await detail(individual);
    check(ad.stockVerified && ad.totalVerifiedQty===2 && ad.availableQty===1 && ad.damagedQty===1,"damaged asset excluded from available count");
    check((await http("/api/assets",coord,"POST",assetPayload("THREE"))).status===200,"new physically present asset added to verified equipment");
    ad=await detail(individual);
    const one=ad.assets.find(a=>a.assetTag===valid.assetTag)!;
    const update={...meta(),assetTag:one.assetTag,serialNumber:one.serialNumber,storageBoxId:B,condition:"GOOD",notes:null,status:"UNDER_REPAIR",expectedUpdatedAt:one.updatedAt};
    check((await http("/api/assets/"+one.id,coord,"PATCH",update)).status===200,"move individual asset into repair");
    check((await http("/api/assets/"+one.id,coord,"PATCH",{...update,idempotencyKey:randomUUID(),status:"AVAILABLE"})).status===409,"stale asset edit rejected");
    ad=await detail(individual);
    check(ad.availableQty===1 && ad.underRepairQty===1 && ad.damagedQty===1 && ad.totalVerifiedQty===3,"serialized status counts reconcile");
    const updated=ad.assets.find(a=>a.id===one.id)!;
    const retire={...update,idempotencyKey:randomUUID(),status:"RETIRED",storageBoxId:null,expectedUpdatedAt:updated.updatedAt};
    check((await http("/api/assets/"+one.id,coord,"PATCH",retire)).status===422,"retirement requires explicit confirmation");
    check((await http("/api/assets/"+one.id,coord,"PATCH",{...retire,confirmRetirement:true})).status===200,"confirmed retirement preserves historical asset");
    ad=await detail(individual);
    check(ad.totalVerifiedQty===2 && ad.assets.length===3 && ad.assets.some(a=>a.status==="RETIRED"),"retired item excluded from totals but history preserved");
    check((await http("/api/inventory/history",member)).status===403,"Member cannot view operational ledger");
    const hist=await http("/api/inventory/history?equipmentId="+q,coord);
    check(hist.status===200 && hist.data.transactions.some((x:{action:string})=>x.action==="STOCK_TRANSFERRED"),"Coordinator sees actual transfer history");
    const assetHist=await http("/api/inventory/history?equipmentId="+individual,coord);
    check(assetHist.status===200 && assetHist.data.transactions.some((x:{assetTag:string})=>x.assetTag===one.assetTag),"individual asset history readable");
    check((await http("/api/admin/audit-logs",coord)).status===403,"Coordinator denied administrator audit logs");
    check((await http("/api/admin/audit-logs?filter=inventory",admin)).status===200,"administrator audit viewer authorized");
    const ledgerRows=await prisma.inventoryTransaction.count({where:{equipmentId:{in:ids.equipment}}});
    const assetIds=(await prisma.asset.findMany({where:{equipmentId:{in:ids.equipment}},select:{id:true}})).map(x=>x.id);
    const audits=await prisma.auditLog.count({where:{entityId:{in:[...ids.equipment,...assetIds]},action:{startsWith:"inventory."}}});
    check(ledgerRows===audits,"every inventory transaction has an atomic audit record");
    console.log(`SUCCESS: ${checks} live HTTP/database assertions; ${ledgerRows} ledger records audited.`);
  } finally {
    for (const cookie of cookies) await http("/api/auth/logout",cookie,"POST").catch(()=>{});
    // Delete only this run's exact, temporary identifiers; sample and user's data remain intact.
    await prisma.$transaction(async tx => {
      const assets=await tx.asset.findMany({where:{equipmentId:{in:ids.equipment}},select:{id:true}});
      await tx.inventoryTransaction.deleteMany({where:{equipmentId:{in:ids.equipment}}});
      await tx.auditLog.deleteMany({where:{entityId:{in:[...ids.equipment,...ids.boxes,...ids.categories,...assets.map(a=>a.id)]}}});
      await tx.asset.deleteMany({where:{equipmentId:{in:ids.equipment}}});
      await tx.storageLocation.deleteMany({where:{equipmentId:{in:ids.equipment}}});
      await tx.equipment.deleteMany({where:{id:{in:ids.equipment}}});
      await tx.storageBox.deleteMany({where:{id:{in:ids.boxes}}});
      await tx.category.deleteMany({where:{id:{in:ids.categories}}});
    });
    await prisma.$disconnect();
    console.log("Isolated QA fixtures cleaned; demo inventory retained.");
  }
}
main().catch(error=>{ console.error(error instanceof Error ? error.message : error); process.exitCode=1; });
