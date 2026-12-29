import { initializeTestEnvironment, assertFails, assertSucceeds } from "@firebase/rules-unit-testing";
import { readFile } from "node:fs/promises";
import { after, before, test } from "node:test";
import { doc, setDoc, getDoc, getDocs, collection, query, where, updateDoc } from "firebase/firestore";
let env;
before(async()=>{
  env=await initializeTestEnvironment({projectId:"demo-secret-party",firestore:{rules:await readFile("firestore.rules","utf8")}});
  await env.withSecurityRulesDisabled(async ctx=>{
    const db=ctx.firestore();
    const docs={
      "users/a":{role:"admin",active:true},
      "users/w1":{role:"waiter",active:true},
      "users/w2":{role:"waiter",active:true},
      "users/off":{role:"waiter",active:false},
      "tables/1":{assignedToUid:"w1"},"tables/2":{assignedToUid:"w2"},
      "orders/o1":{table:"1",status:"Čeka"},"orders/o2":{table:"2",status:"Čeka"},
      "tableSessions/s1":{table:"1"},"serviceRequests/r1":{table:"1",status:"Novo"},
      "clubEvents/e1":{title:"Semafor",day:"2026-12-30",published:true},
      "inventory/i1":{quantity:10},"menu/m1":{name:"Kola",price:200}
    };
    await Promise.all(Object.entries(docs).map(([p,d])=>setDoc(doc(db,p),d)));
  });
});
after(async()=>{if(env)await env.cleanup();});
const dbFor=uid=>env.authenticatedContext(uid).firestore();
test("admin can read all tables and manage orders",async()=>{
  const db=dbFor("a");
  await assertSucceeds(getDocs(collection(db,"tables")));
  await assertSucceeds(updateDoc(doc(db,"orders/o2"),{status:"U pripremi"}));
});
test("waiter queries only assigned tables and cannot read another table",async()=>{
  const db=dbFor("w1");
  await assertSucceeds(getDocs(query(collection(db,"tables"),where("assignedToUid","==","w1"))));
  await assertSucceeds(getDoc(doc(db,"orders/o1")));
  await assertSucceeds(getDocs(query(collection(db,"orders"),where("table","==","1"))));
  await assertSucceeds(getDoc(doc(db,"tableSessions/s1")));
  await assertFails(getDocs(collection(db,"orders")));
  await assertFails(getDoc(doc(db,"orders/o2")));
  await assertFails(getDoc(doc(db,"tables/2")));
  await assertFails(updateDoc(doc(db,"users/w1"),{role:"admin"}));
  await assertFails(updateDoc(doc(db,"tables/2"),{assignedToUid:"w1"}));
  await assertFails(updateDoc(doc(db,"orders/o1"),{total:1}));
  await assertFails(getDocs(collection(db,"inventory")));
  await assertSucceeds(updateDoc(doc(db,"serviceRequests/r1"),{status:"Rešeno",resolvedAt:123}));
});
test("reassignment and deactivation take effect without sign-in",async()=>{
  await env.withSecurityRulesDisabled(async ctx=>{
    await updateDoc(doc(ctx.firestore(),"tables/1"),{assignedToUid:"w2"});
    await updateDoc(doc(ctx.firestore(),"users/w2"),{active:false});
  });
  await assertFails(getDoc(doc(dbFor("w1"),"orders/o1")));
  await assertFails(getDoc(doc(dbFor("w2"),"orders/o1")));
  await assertFails(getDoc(doc(dbFor("off"),"tables/1")));
});
test("public menu and validated submissions",async()=>{
  const db=env.unauthenticatedContext().firestore();
  await assertSucceeds(getDoc(doc(db,"menu/m1")));
  await assertSucceeds(setDoc(doc(db,"partyWall/test"),{song:"Pesma",artist:"",status:"Novo",createdAt:123}));
  await assertSucceeds(setDoc(doc(db,"reservations/test"),{name:"Gost",phone:"061123456",time:"22:00",guests:2,source:"Online",eventId:"e1",note:"",day:"2026-12-30",eventTitle:"Semafor",status:"Na čekanju",createdAt:123}));
  await assertFails(setDoc(doc(db,"orders/fake"),{table:"1",total:1,status:"Servirano"}));
  await assertFails(updateDoc(doc(db,"menu/m1"),{price:1}));
  await assertFails(setDoc(doc(db,"partyWall/bad"),{song:"x",artist:"",status:"Odobreno",createdAt:123}));
  await assertFails(getDoc(doc(db,"reservations/test")));
});

import { encodeNightReport } from "../lib/nightReport.js";
import assert from "node:assert/strict";
test("party night reports are accepted by Firestore",async()=>{
  const db=dbFor("a");
  const report={total:400,topTables:[["1",400]],topDrinks:[["Kola",2]],waiters:[["Ana",400]]};
  await assert.rejects(async()=>setDoc(doc(db,"partyNights/nested"),{report}));
  await assertSucceeds(setDoc(doc(db,"partyNights/valid"),{status:"Završeno",report:encodeNightReport(report)}));
  assert.equal((await getDoc(doc(db,"partyNights/valid"))).data().report.topTables[0].value,400);
});
