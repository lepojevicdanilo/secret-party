import { requireStaff, apiError, bad } from "@/lib/firebaseAdmin";
import { modules, defaults } from "@/lib/staffPermissions";
export const runtime="nodejs";
function permissions(value) {
  return Object.fromEntries(modules.map(k=>[k,typeof value?.[k]==="boolean"?value[k]:Boolean(defaults[k])]));
}
export async function GET(request) {
  try {
    const {auth,db}=await requireStaff(request,true);
    const users=[];
    let token;
    do {
      const page=await auth.listUsers(1000,token);
      const refs=page.users.map(u=>db.doc("users/"+u.uid));
      const profiles=refs.length?await db.getAll(...refs):[];
      profiles.forEach((snap,i)=>{
        const p=snap.data(), u=page.users[i];
        if(p?.role==="waiter") users.push({uid:u.uid,email:u.email||"",name:p.name||u.displayName||"",active:p.active!==false && !u.disabled,permissions:permissions(p.permissions)});
      });
      token=page.pageToken;
    } while(token);
    return Response.json({users});
  } catch(e){return apiError(e);}
}
export async function POST(request) {
  try {
    const {auth,db}=await requireStaff(request,true);
    const body=await request.json(), {action,uid}=body;
    if(action==="create") {
      if(typeof body.email!=="string" || typeof body.password!=="string" || body.password.length<6 || !body.name?.trim()) bad("Unesite ime, email i lozinku od najmanje 6 znakova.");
      const user=await auth.createUser({email:body.email.trim(),password:body.password,displayName:body.name.trim()});
      try {await db.doc("users/"+user.uid).create({email:user.email,name:body.name.trim(),role:"waiter",active:true,permissions:permissions(body.permissions)});}
      catch(e){await auth.deleteUser(user.uid);throw e;}
      return Response.json({uid:user.uid});
    }
    if(action==="assign") {
      if(uid && (typeof uid!=="string" || uid.includes("/"))) bad("Neispravan korisnik.");
      const ids=[...new Set(body.tables||[])];
      if(!ids.length || ids.length>400 || ids.some(id=>typeof id!=="string" || !/^(?:[1-9]|[1-6][0-9]|70)$/.test(id))) bad("Neispravni stolovi.");
      if(uid) {
        const p=(await db.doc("users/"+uid).get()).data();
        if(p?.role!=="waiter" || p.active===false) bad("Konobar nije aktivan.");
      }
      const batch=db.batch();
      const {FieldValue}=await import("firebase-admin/firestore");
      for(const id of ids) batch.set(db.doc("tables/"+id),{assignedToUid:uid || FieldValue.delete()},{merge:true});
      await batch.commit();return Response.json({ok:true});
    }
    if(typeof uid!=="string" || !uid || uid.includes("/")) bad("Neispravan korisnik.");
    const ref=db.doc("users/"+uid), p=(await ref.get()).data();
    if(p?.role!=="waiter") bad("Nalog nije konobar.");
    if(action==="update") {
      const name=String(body.name||"").trim(), email=String(body.email||"").trim();
      if(!name || !email) bad("Ime i email su obavezni.");
      await auth.updateUser(uid,{displayName:name,email,disabled:body.active===false});
      await ref.update({name,email,active:body.active!==false,permissions:permissions(body.permissions)});
      if(body.active===false) await auth.revokeRefreshTokens(uid);
    } else if(action==="reset") {
      await ref.update({permissions:permissions(defaults)});
      const tables=await db.collection("tables").where("assignedToUid","==",uid).get();
      for(let i=0;i<tables.size;i+=400) {
        const batch=db.batch(), {FieldValue}=await import("firebase-admin/firestore");
        tables.docs.slice(i,i+400).forEach(d=>batch.update(d.ref,{assignedToUid:FieldValue.delete()}));await batch.commit();
      }
      await auth.revokeRefreshTokens(uid);
    } else if(action==="delete") {
      await ref.update({active:false});
      await auth.updateUser(uid,{disabled:true});
      const tables=await db.collection("tables").where("assignedToUid","==",uid).get();
      for(let i=0;i<tables.size;i+=400) {
        const batch=db.batch(), {FieldValue}=await import("firebase-admin/firestore");
        tables.docs.slice(i,i+400).forEach(d=>batch.update(d.ref,{assignedToUid:FieldValue.delete()}));await batch.commit();
      }
      await auth.deleteUser(uid);await ref.delete();
    } else bad("Nepoznata operacija.");
    return Response.json({ok:true});
  } catch(e){return apiError(e);}
}
