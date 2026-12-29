import { initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { spawn } from "node:child_process";
import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

if(!process.env.FIRESTORE_EMULATOR_HOST || !process.env.FIREBASE_AUTH_EMULATOR_HOST)
  throw Error("Pokrenite kroz Firebase emulatore.");
const projectId="demo-secret-party";
process.env.FIREBASE_PROJECT_ID=projectId;
process.env.GCLOUD_PROJECT=projectId;
delete process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const app=initializeApp({projectId});
const auth=getAuth(app), db=getFirestore(app);
const server=spawn(process.execPath,["node_modules/next/dist/bin/next","start","-p","3219"],{
  env:{...process.env,PORT:"3219"},stdio:["ignore","pipe","pipe"]
});
let logs="";
server.stdout.on("data",d=>logs+=d);server.stderr.on("data",d=>logs+=d);
const base="http://127.0.0.1:3219";
async function call(path,body,token){
  const res=await fetch(base+path,{method:body?"POST":"GET",headers:{...(body?{"Content-Type":"application/json"}:{}),...(token?{Authorization:"Bearer "+token}:{})},...(body?{body:JSON.stringify(body)}:{})});
  return {status:res.status,data:await res.json()};
}
async function login(email,password){
  const url="http://"+process.env.FIREBASE_AUTH_EMULATOR_HOST+"/identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=fake";
  const res=await fetch(url,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({email,password,returnSecureToken:true})});
  const data=await res.json();assert.ok(data.idToken,JSON.stringify(data.error));return data.idToken;
}
try{
  let ready=false;
  for(let i=0;i<120;i++){try{await fetch(base+"/login");ready=true;break;}catch{await delay(1000);}}
  assert.ok(ready,logs);
  const a=await auth.createUser({email:"admin@example.test",password:"test-password"});
  await db.doc("users/"+a.uid).set({role:"admin",active:true});
  const admin=await login("admin@example.test","test-password");
  assert.equal((await call("/api/staff")).status,401);
  const created=await call("/api/staff",{action:"create",name:"Konobar",email:"waiter@example.test",password:"test-password"},admin);
  assert.equal(created.status,200,JSON.stringify(created.data));
  const uid=created.data.uid, waiter=await login("waiter@example.test","test-password");
  assert.equal((await call("/api/staff",null,waiter)).status,403);
  const ids=Array.from({length:20},(_,i)=>String(i+1));
  assert.equal((await call("/api/staff",{action:"assign",uid,tables:ids},admin)).status,200);
  assert.equal((await db.collection("tables").where("assignedToUid","==",uid).get()).size,20);
  const second=await call("/api/staff",{action:"create",name:"Drugi",email:"second@example.test",password:"test-password"},admin);
  assert.equal(second.status,200);
  assert.equal((await call("/api/staff",{action:"assign",uid:second.data.uid,tables:["1"]},admin)).status,200);
  await db.doc("menu/m1").set({name:"Kola",price:200});
  await db.doc("inventory/m1").set({name:"Kola",menuId:"m1",quantity:10});
  const order=await call("/api/guest/1",{action:"order",items:[{id:"m1",quantity:2,price:1}]});
  assert.equal(order.status,200,JSON.stringify(order.data));
  const orders=await db.collection("orders").get(), o=orders.docs[0];
  assert.equal(o.data().total,400);
  assert.equal((await call("/api/staff/order",{id:o.id,status:"Servirano"},waiter)).status,403);
  const secondToken=await login("second@example.test","test-password");
  assert.equal((await call("/api/staff/order",{id:o.id,status:"Servirano"},secondToken)).status,200);
  assert.equal((await db.doc("inventory/m1").get()).data().quantity,8);
  assert.equal((await call("/api/guest/1",{action:"call",type:"waiter"})).status,200);
  assert.equal((await call("/api/staff",{action:"update",uid:second.data.uid,name:"Drugi",email:"second@example.test",active:false},admin)).status,200);
  assert.equal((await call("/api/staff/order",{id:o.id,status:"U pripremi"},secondToken)).status,401);
  console.log("API emulator: login, create, 20 dodela, prenos, zabrana, QR, inventar i deaktivacija prošli.");
}catch(e){console.error(logs.slice(-5000));throw e;}
finally{server.kill();}
