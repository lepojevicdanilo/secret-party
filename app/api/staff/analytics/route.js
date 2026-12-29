import { requireStaff, apiError } from "@/lib/firebaseAdmin";
import { permissionsFor } from "@/lib/staffPermissions";
import { orderTotal } from "@/lib/orderTotal";
export const runtime="nodejs";
export async function GET(request){
  try{
    const {profile,db}=await requireStaff(request);
    if(!permissionsFor(profile).analytics)throw Object.assign(Error("Pristup nije dozvoljen."),{status:403});
    const orders=await db.collection("orders").where("status","==","Servirano").get();
    return Response.json({count:orders.size,total:orders.docs.reduce((sum,d)=>sum+orderTotal(d.data()),0)},{headers:{"Cache-Control":"no-store"}});
  }catch(e){return apiError(e);}
}
