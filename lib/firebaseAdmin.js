import "server-only";
import { prepareFederation } from "@/lib/vercelFederation";
import { cert, getApps, initializeApp, applicationDefault } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
export async function adminServices() {
  if(process.env.VERCEL_ENV==="preview" && (!process.env.FIREBASE_PROJECT_ID || process.env.FIREBASE_PROJECT_ID==="secret-party-d63ef"))
    throw Object.assign(Error("Preview zahteva odvojen Firebase projekat."),{status:503});
  await prepareFederation();
  let app=getApps()[0];
  if(!app) {
    const raw=process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
    const credential=raw ? cert(JSON.parse(raw)) : applicationDefault();
    app=initializeApp({credential,projectId:process.env.FIREBASE_PROJECT_ID || "secret-party-d63ef"});
  }
  return {auth:getAuth(app),db:getFirestore(app)};
}
export async function requireStaff(request, adminOnly=false) {
  const token=request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if(!token) throw Object.assign(Error("Prijava je obavezna."),{status:401});
  const {auth,db}=await adminServices();
  let decoded;
  try { decoded=await auth.verifyIdToken(token,true); } catch { throw Object.assign(Error("Prijava nije važeća."),{status:401}); }
  const snap=await db.doc("users/"+decoded.uid).get(), profile=snap.data();
  if(!profile || profile.active===false || !["admin","waiter"].includes(profile.role) || (adminOnly && profile.role!=="admin"))
    throw Object.assign(Error("Pristup nije dozvoljen."),{status:403});
  return {uid:decoded.uid,profile,auth,db};
}
export function apiError(error) {
  return Response.json({error:error.status ? error.message : "Serverska operacija nije uspela."},{status:error.status || 500});
}
export function bad(message) { throw Object.assign(Error(message),{status:400}); }
