import { requireStaff, apiError, bad } from "@/lib/firebaseAdmin";
import { permissionsFor } from "@/lib/staffPermissions";
import { FieldValue } from "firebase-admin/firestore";
import { stockDeduction } from "@/lib/stockUnits";
export const runtime="nodejs";
export async function POST(request) {
  try {
    const {uid,profile,db}=await requireStaff(request);
    const {id,status}=await request.json();
    if(typeof id!=="string" || !id || id.includes("/") || !["U pripremi","Servirano"].includes(status)) bad("Neispravna izmena.");
    const ref=db.doc("orders/"+id);
    await db.runTransaction(async tx=>{
      const order=(await tx.get(ref)).data();
      if(!order) bad("Porudžbina ne postoji.");
      const table=(await tx.get(db.doc("tables/"+String(order.table)))).data();
      if(profile.role!=="admin" && (!permissionsFor(profile).orders || table?.assignedToUid!==uid))
        throw Object.assign(Error("Pristup nije dozvoljen."),{status:403});
      if(order.status===status)return;
      if(order.status==="Servirano") bad("Porudžbina je već servirana.");
      if(status==="Servirano" && !order.stockApplied) {
        const inv=await tx.get(db.collection("inventory"));
        for(const item of order.items||[]) {
          const linked=inv.docs.find(d=>d.id===item.id || d.data().menuId===item.id);
          const matches=inv.docs.filter(d=>String(d.data().name).trim().toLowerCase()===String(item.name).trim().toLowerCase());
          const entry=linked || (matches.length===1?matches[0]:null);
          if(entry) tx.update(entry.ref,{quantity:FieldValue.increment(-stockDeduction(entry.data(),item.quantity))});
        }
      }
      tx.update(ref,{status,...(status==="Servirano"?{stockApplied:true,servedAt:Date.now()}:{})});
    });
    return Response.json({ok:true});
  } catch(e){return apiError(e);}
}
