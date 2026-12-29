import { applicationDefault, cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
const projectId=process.env.FIREBASE_PROJECT_ID || "secret-party-d63ef";
const credential=process.env.FIREBASE_SERVICE_ACCOUNT_JSON ? cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON)) : applicationDefault();
initializeApp({credential,projectId});
const auth=getAuth(),db=getFirestore();
const emails=[1,2,3,4].map(n=>"konobar"+n+"@gmail.com");
for(const email of emails){
  try{
    const u=await auth.getUserByEmail(email), p=(await db.doc("users/"+u.uid).get()).data();
    console.log(JSON.stringify({email,uid:u.uid,disabled:u.disabled,role:p?.role||null,active:p?.active??null,profileExists:!!p}));
  }catch(e){console.log(JSON.stringify({email,error:e.code||"unavailable"}));}
}
const adminEmail=process.env.ADMIN_EMAIL;
if(adminEmail){
  const u=await auth.getUserByEmail(adminEmail), p=(await db.doc("users/"+u.uid).get()).data();
  console.log(JSON.stringify({adminUid:u.uid,role:p?.role||null,active:p?.active??null}));
}
const token=await credential.getAccessToken();
async function rulesGet(path){
  const r=await fetch("https://firebaserules.googleapis.com/v1/"+path,{headers:{Authorization:"Bearer "+token.access_token}});
  if(!r.ok)throw Error("Rules API: HTTP "+r.status);
  return r.json();
}
const release=await rulesGet("projects/"+projectId+"/releases/cloud.firestore");
const ruleset=await rulesGet(release.rulesetName);
const dir=join(".firebase-backups",projectId);
await mkdir(dir,{recursive:true});
await writeFile(join(dir,"firestore-rules-"+Date.now()+".json"),JSON.stringify({release,ruleset},null,2),{flag:"wx"});
console.log("Pravila su sačuvana lokalno u "+dir);
