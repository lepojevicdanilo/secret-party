"use client";
import { useEffect, useRef, useState } from "react";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { changeOrderStatus } from "@/lib/clubOperations";
import { formatDin, orderTotal } from "@/lib/orderTotal";
import useOrderSound from "@/lib/useOrderSound";
import LiveStockAlerts from "@/components/StockAlerts";
export default function ClubAdmin() {
  const [orders,setOrders]=useState([]), [filter,setFilter]=useState("SVE");
  const [newIds,setNewIds]=useState([]), [error,setError]=useState("");
  const previous=useRef(null), timer=useRef(null);
  const sound=useOrderSound(), notify=useRef(sound.notify), router=useRouter();
  useEffect(()=>{notify.current=sound.notify;},[sound.notify]);
  useEffect(()=>onAuthStateChanged(auth,user=>{if(!user)router.push("/login");}),[router]);
  useEffect(()=>{
    const stop=onSnapshot(collection(db,"orders"),snap=>{
      const data=snap.docs.map(d=>({id:d.id,...d.data()}));
      if(previous.current) {
        const incoming=data.filter(o=>!o.archived && !previous.current.has(o.id));
        if(incoming.length){notify.current();if(navigator.vibrate)navigator.vibrate([200,100,200]);
          setNewIds(incoming.map(o=>o.id));clearTimeout(timer.current);timer.current=setTimeout(()=>setNewIds([]),4000);}
      }
      previous.current=new Set(data.map(o=>o.id));setOrders(data);
    },()=>setError("Porudžbine nisu učitane."));
    return()=>{stop();clearTimeout(timer.current);};
  },[]);
  async function run(fn){try{setError("");await fn();}catch{setError("Izmena nije sačuvana. Pokušajte ponovo.");}}
  const visible=orders.filter(o=>!o.archived && (filter==="SVE" || o.status===filter)).sort((a,b)=>Number(b.time)-Number(a.time));
  return <main className="operations-page orders-workspace">
    <div className="ops-heading"><div><p className="board-eyebrow">Rad kluba</p><h1>Porudžbine</h1></div>
      <div className="ops-actions"><button onClick={sound.toggle} aria-pressed={sound.enabled}>{sound.enabled?"Zvuk uključen":"Uključi zvuk"}</button>
      <button onClick={()=>run(async()=>{for(const o of orders.filter(o=>o.status==="Servirano" && !o.archived))await updateDoc(doc(db,"orders",o.id),{archived:true});})}>Arhiviraj servirane</button></div></div>
    <div className="ops-actions order-filters">{["SVE","Čeka","U pripremi","Servirano"].map(f=><button key={f} aria-pressed={filter===f} onClick={()=>setFilter(f)}>{f}</button>)}</div>
    {error && <p role="alert">{error}</p>}{sound.error && <p role="alert">Zvuk nije omogućen u pregledaču.</p>}
    <LiveStockAlerts/>
    {!visible.length && <p className="board-hint">Nema porudžbina za izabrani prikaz.</p>}
    <div className="ops-cards">{visible.map(o=><article key={o.id} className={"ops-card order-card "+(newIds.includes(o.id)?"new-order":"")}>
      <div className="order-card-head"><div><p className="board-eyebrow">Porudžbina</p><h2>Sto {o.table}</h2></div><span className="order-badge" data-status={o.status}>{o.status}</span></div>
      <div className="order-items">{o.items?.map((i,n)=><div key={n}><span>{i.name} × {i.quantity}</span><b>{formatDin(Number(i.price)*Number(i.quantity))}</b></div>)}</div>
      <div className="order-total"><span>Ukupno</span><strong>{formatDin(orderTotal(o))}</strong></div>
      <div className="ops-actions">{[["Čeka","Čeka"],["U pripremi","Priprema"],["Servirano","Servirano"]].map(([status,label])=><button key={status} aria-pressed={o.status===status} onClick={()=>run(()=>changeOrderStatus(o,status))}>{label}</button>)}</div>
    </article>)}</div>
  </main>;
}
