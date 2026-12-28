"use client";
import { createPortal } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { collection, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { availableServings, stockThreshold } from "@/lib/stockUnits";

export default function ClubNotifications() {
  const [items,setItems]=useState([]);
  const [toast,setToast]=useState(null);
  const [open,setOpen]=useState(false);
  const timers=useRef([]);
  function push(kind,text,href) {
    const item={id:Date.now()+"-"+Math.random(),kind,text,href,read:false};
    setItems(old=>[item,...old].slice(0,50)); setToast(item);
    const timer=setTimeout(()=>setToast(current=>current?.id===item.id?null:current),8000);
    timers.current.push(timer);
  }
  useEffect(()=>{
    let stops=[];
    const stopAuth=onAuthStateChanged(auth,user=>{
      stops.forEach(stop=>stop());stops=[];
      if(!user) {setItems([]);setToast(null);return;}
      function watch(name,handle) {
        let initial=true;
        const seen=new Set(), low=new Set();
        stops.push(onSnapshot(collection(db,name),snap=>{
          if(name==="inventory") {
            const current=new Set();
            snap.docs.forEach(d=>{
              const item=d.data(), n=availableServings(item);
              if(n!==null && n<=stockThreshold(item)) {
                current.add(d.id);
                if(!initial && !low.has(d.id)) push("Zalihe",(item.name||"Piće")+" je blizu nestanka.","/inventory");
              }
            });
            if(initial && current.size) push("Zalihe",current.size+" artikala je na pragu dopune.","/inventory");
            low.clear();current.forEach(id=>low.add(id));initial=false;return;
          }
          snap.docs.forEach(d=>{
            if(!initial && !seen.has(d.id)) handle(d.data());
            seen.add(d.id);
          });
          initial=false;
        },()=>{}));
      }
      watch("orders",o=>{if(o.status!=="Servirano") push("Porudžbina","Nova porudžbina · sto "+o.table,"/admin/waiter");});
      watch("serviceRequests",r=>{if(r.status==="Novo") push("Poziv",(r.type==="bill"?"Zatražen račun":"Pozvan konobar")+" · sto "+r.table,"/admin/waiter");});
      watch("inventory",()=>{});
    });
    return()=>{stopAuth();stops.forEach(stop=>stop());timers.current.forEach(clearTimeout);};
  },[]);
  const unread=items.filter(i=>!i.read).length;
  return <div className="club-notifications">
    <button className="notify-toggle" aria-expanded={open} onClick={()=>{setOpen(!open);if(!open)setItems(old=>old.map(i=>({...i,read:true})));}}>
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M9 20a3 3 0 0 0 6 0"/></svg>
      Obaveštenja{unread>0 && <b>{unread}</b>}</button>
    {open && <section className="notify-panel"><div><strong>Obaveštenja</strong><button onClick={()=>setOpen(false)}>Zatvori</button></div>
      {items.length ? items.map(i=><a key={i.id} href={i.href} onClick={()=>setOpen(false)}><small>{i.kind}</small><span>{i.text}</span></a>) : <p>Nema novih obaveštenja.</p>}
      {items.length>0 && <button onClick={()=>setItems([])}>Očisti prikaz</button>}</section>}
    {toast && createPortal(<div className="notify-toast" role="status"><a href={toast.href}><small>{toast.kind}</small><strong>{toast.text}</strong></a>
      <button aria-label="Zatvori obaveštenje" onClick={()=>setToast(null)}>×</button></div>,document.body)}
  </div>;
}
