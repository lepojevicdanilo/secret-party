import { applicationDefault, cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
const projectId=process.env.FIREBASE_PROJECT_ID || "secret-party-d63ef";
const apply=process.argv.includes("--apply");
const confirm=process.argv.find(a=>a.startsWith("--confirm-project="))?.split("=")[1];
if(apply && confirm!==projectId)throw Error("Za primenu je potreban --confirm-project="+projectId);
initializeApp({projectId,credential:process.env.FIREBASE_SERVICE_ACCOUNT_JSON?cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)):applicationDefault()});
const auth=getAuth(),db=getFirestore();
for(const n of [1,2,3,4]){
  const email="konobar"+n+"@gmail.com";
  const u=await auth.getUserByEmail(email), ref=db.doc("users/"+u.uid), snap=await ref.get(), p=snap.data();
  const eligible=!!p && !p.role && !u.disabled && p.active!==false;
  console.log(JSON.stringify({email,uid:u.uid,role:p?.role||null,action:eligible?"set waiter":"skip",apply}));
  if(apply && eligible)await db.runTransaction(async tx=>{
    const current=(await tx.get(ref)).data();
    if(current && !current.role && current.active!==false)tx.update(ref,{role:"waiter"});
  });
}
