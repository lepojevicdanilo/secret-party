"use client";
import { useEffect, useMemo, useState } from "react";
export default function useMenuStock(tableId) {
  const [inventory,setInventory]=useState([]);
  useEffect(()=>{
    let live=true;
    async function refresh(){try{const r=await fetch("/api/guest/"+encodeURIComponent(tableId),{cache:"no-store"});if(r.ok){const d=await r.json();if(live)setInventory(d.stock||[]);}}catch{}}
    refresh();const timer=setInterval(refresh,10000);return()=>{live=false;clearInterval(timer);};
  },[tableId]);
  return useMemo(()=>{
    const normalize=n=>String(n||"").trim().toLowerCase();
    return item=>{
      const matches=inventory.filter(x=>x.id===item.id || x.menuId===item.id || normalize(x.name)===normalize(item.name));
      return matches.length===1 ? matches[0].servings : null;
    };
  },[inventory]);
}
