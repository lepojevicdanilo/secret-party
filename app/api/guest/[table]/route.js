import { adminServices, apiError, bad } from "@/lib/firebaseAdmin";
import { FieldValue } from "firebase-admin/firestore";
import { availableServings } from "@/lib/stockUnits";
export const runtime="nodejs";
async function tableId(params) {
  const {table}=await params;
  if(!/^(?:[1-9]|[1-6][0-9]|70)$/.test(table)) bad("Nepoznat sto.");
  return table;
}
export async function GET(request,{params}) {
  try {
    const table=await tableId(params),{db}=await adminServices();
    const state=(await db.doc("tables/"+table).get()).data()||{};
    const orders=state.activeSessionId ? await db.collection("orders").where("table","==",table).where("sessionId","==",state.activeSessionId).get() : null;
    const inv=await db.collection("inventory").get();
    return Response.json({activeSessionId:state.activeSessionId||null,orders:orders?.docs.map(d=>{
      const o=d.data();return {id:d.id,status:o.status,items:(o.items||[]).map(i=>({name:i.name,price:i.price,quantity:i.quantity}))};
    })||[],stock:inv.docs.map(d=>{const x=d.data();return {id:d.id,menuId:x.menuId,name:x.name,servings:availableServings(x)};})},{headers:{"Cache-Control":"no-store"}});
  } catch(e){return apiError(e);}
}
export async function POST(request,{params}) {
  try {
    const table=await tableId(params),body=await request.json(),{db}=await adminServices();
    if(body.action==="call") {
      if(!["waiter","bill"].includes(body.type)) bad("Neispravan poziv.");
      const state=(await db.doc("tables/"+table).get()).data()||{};
      await db.collection("serviceRequests").add({table,sessionId:state.activeSessionId||null,type:body.type,status:"Novo",time:Date.now()});
    } else if(body.action==="order") {
      if(!Array.isArray(body.items)||!body.items.length||body.items.length>50) bad("Neispravna porudžbina.");
      const quantities=new Map();
      for(const i of body.items) {
        if(typeof i.id!=="string" || !i.id || i.id.includes("/") || !Number.isInteger(i.quantity)||i.quantity<1||i.quantity>50) bad("Neispravna stavka.");
        quantities.set(i.id,(quantities.get(i.id)||0)+i.quantity);
      }
      const inventory=await db.collection("inventory").get();
      const tableRef=db.doc("tables/"+table), orderRef=db.collection("orders").doc(), sessionRef=db.collection("tableSessions").doc();
      await db.runTransaction(async tx=>{
        const state=(await tx.get(tableRef)).data()||{};
        const items=[];
        for(const [id,quantity] of quantities) {
          const menu=(await tx.get(db.doc("menu/"+id))).data();
          if(!menu || !Number.isFinite(Number(menu.price)) || Number(menu.price)<0) bad("Piće nije dostupno.");
          const matches=inventory.docs.filter(d=>d.id===id || d.data().menuId===id || String(d.data().name).trim().toLowerCase()===String(menu.name).trim().toLowerCase());
          const stock=matches.length===1?availableServings(matches[0].data()):null;
          if(stock===null || quantity>stock) bad("Proverite stanje pića sa konobarom.");
          items.push({id,name:menu.name,price:Number(menu.price),quantity});
        }
        const sessionId=state.activeSessionId||sessionRef.id;
        if(!state.activeSessionId) {
          tx.set(sessionRef,{table,waiter:state.waiter||"",status:"Aktivna",startedAt:Date.now()});
          tx.set(tableRef,{activeSessionId:sessionId,occupied:true},{merge:true});
        }
        tx.set(orderRef,{table,sessionId,items,total:items.reduce((s,i)=>s+i.price*i.quantity,0),time:Date.now(),status:"Čeka"});
      });
    } else bad("Nepoznata radnja.");
    return Response.json({ok:true});
  } catch(e){return apiError(e);}
}
