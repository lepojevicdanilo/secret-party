"use client";
import { useCallback, useEffect, useState } from "react";
import useOrderSound from "@/lib/useOrderSound";
import { signOut } from "firebase/auth";
import { collection, doc, onSnapshot, query, where, updateDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
import { useStaff, staffFetch } from "@/lib/useStaff";
import { permissionsFor, moduleLabels } from "@/lib/staffPermissions";
import { formatDin, orderTotal } from "@/lib/orderTotal";
import { useCollection } from "@/lib/clubStudio";

async function resolveRequest(id){await updateDoc(doc(db,"serviceRequests",id),{status:"Rešeno",resolvedAt:Date.now()});}
function TableData({table,permissions,onOrder,onSignal}) {
  const [orders,setOrders]=useState([]),[calls,setCalls]=useState([]),[sessions,setSessions]=useState([]);
  useEffect(()=>{
    const stops=[];
    function listen(name,set){
      let initial=true;
      stops.push(onSnapshot(query(collection(db,name),where("table","==",table)),s=>{
        set(s.docs.map(d=>({...d.data(),id:d.id})));
        if(!initial && (name==="orders" || name==="serviceRequests"))for(const change of s.docChanges()){
          if(change.type==="added" && ["Čeka","Novo"].includes(change.doc.data().status))onSignal(name,table);
        }
        initial=false;
      },()=>set([])));
    }
    if(permissions.orders)listen("orders",setOrders);
    if(permissions.requests)listen("serviceRequests",setCalls);
    if(permissions.tables)listen("tableSessions",setSessions);
    return()=>stops.forEach(s=>s());
  },[table,permissions.orders,permissions.requests,permissions.tables,onSignal]);
  const active=orders.filter(o=>o.status!=="Servirano");
  return <article className="ops-card"><p className="board-eyebrow">Dodeljeni sto</p><h3>Sto {table}</h3>
    {sessions.filter(s=>s.status==="Aktivna").map(s=><p key={s.id}>Aktivna poseta</p>)}
    {calls.filter(c=>c.status==="Novo").map(c=><div className="ops-order" key={c.id}>{c.type==="bill"?"Zatražen račun":"Pozvan konobar"} <button onClick={()=>resolveRequest(c.id).catch(()=>{})}>Rešeno</button></div>)}
    {active.map(o=><div className="ops-order" key={o.id}><b>{o.status}</b>{(o.items||[]).map((i,n)=><div key={n}>{i.name} × {i.quantity}</div>)}
      <p>{formatDin(orderTotal(o))}</p><button onClick={()=>onOrder(o.id,o.status==="Čeka"?"U pripremi":"Servirano")}>{o.status==="Čeka"?"Priprema":"Servirano"}</button></div>)}
    {!active.length && <p>Dok nema aktivnih porudžbina.</p>}
  </article>;
}
function Extra({name}) {
  const collectionName={inventory:"inventory",reservations:"reservations",content:"clubEvents"}[name];
  const {rows,error}=useCollection(collectionName);
  return <section className="ops-card"><h2>{moduleLabels[name]}</h2>{error && <p>Podaci nisu dostupni.</p>}
    {rows.map(r=><div className="report-line" key={r.id}><span>{r.name||r.title||r.status}</span><b>{name==="inventory"?r.quantity:name==="reservations"?r.eventTitle:r.day}</b></div>)}</section>;
}
export default function ServiceWorkspace() {
  const {user,profile}=useStaff();
  const permissions=permissionsFor(profile);
  const [tables,setTables]=useState([]),[error,setError]=useState(""),[tab,setTab]=useState("tables");
  useEffect(()=>{
    if(!user || !(permissions.tables || permissions.orders || permissions.requests))return;
    return onSnapshot(query(collection(db,"tables"),where("assignedToUid","==",user.uid)),s=>setTables(s.docs.map(d=>d.id).sort((a,b)=>Number(a)-Number(b))),()=>setError("Stolovi nisu učitani."));
  },[user,permissions.tables,permissions.orders,permissions.requests]);
  async function advance(id,status){try{await staffFetch("/api/staff/order",{id,status});setError("");}catch(e){setError(e.message);}}
  const sound=useOrderSound();
  const [notice,setNotice]=useState("");
  const onSignal=useCallback((kind,table)=>{
    setNotice((kind==="orders"?"Nova porudžbina":"Poziv konobara")+" · sto "+table);
    sound.notify();
  },[sound.notify]);
  const extras=["inventory","reservations","content","analytics"].filter(k=>permissions[k]);
  return <main className="operations-page"><div className="ops-heading"><div><p className="board-eyebrow">Club Control</p><h1>Konobarski panel</h1></div>
    <button onClick={sound.toggle}>{sound.enabled?"Isključi zvuk":"Uključi zvuk"}</button>
    <button onClick={()=>signOut(auth).then(()=>location.assign("/login"))}>Odjavi se</button></div>
    <div className="ops-actions"><button onClick={()=>setTab("tables")}>Stolovi</button>{extras.map(k=><button key={k} onClick={()=>setTab(k)}>{moduleLabels[k]}</button>)}</div>
    {error && <p role="alert">{error}</p>}
    {notice && <div className="cart-toast" role="status">{notice} <button onClick={()=>setNotice("")}>Zatvori</button></div>}
    {sound.error && <p role="alert">Zvuk nije omogućen u pregledaču.</p>}
    {tab==="tables" ? <><h2>Moji stolovi · {tables.length}</h2><div className="ops-cards">{tables.map(t=><TableData key={t} table={t} permissions={permissions} onOrder={advance} onSignal={onSignal}/>)}</div></>
      : extras.includes(tab) && (tab==="analytics"?<StaffAnalytics/>:<Extra name={tab}/>)}
  </main>;
}
function StaffAnalytics(){
  const [report,setReport]=useState(null),[error,setError]=useState("");
  useEffect(()=>{staffFetch("/api/staff/analytics").then(setReport).catch(e=>setError(e.message));},[]);
  return <section className="ops-card"><h2>Pregled prometa</h2>{error && <p>{error}</p>}{report && <strong>{formatDin(report.total)} · {report.count} porudžbina</strong>}</section>;
}
