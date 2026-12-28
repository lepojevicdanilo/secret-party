"use client";
import { useEffect, useState } from "react";
import { collection, getDocs, limit, query, startAfter } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useCollection, showTime } from "@/lib/clubStudio";
import { formatDin, orderTotal } from "@/lib/orderTotal";
import { archiveCollections } from "@/lib/partyArchive";
import StaffGuard from "@/components/StaffGuard";
const labels={reservations:"Rezervacije",orders:"Porudžbine",tableSessions:"Istorija stolova",serviceRequests:"Pozivi",partyNights:"Večeri",partyWall:"Muzičke želje",tables:"Stolovi"};
function Details({archive}) {
  const [type,setType]=useState("orders"),[rows,setRows]=useState([]),[cursor,setCursor]=useState(null);
  const [more,setMore]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState("");
  useEffect(()=>{
    let live=true;setRows([]);setCursor(null);setMore(false);setBusy(true);setError("");
    getDocs(query(collection(db,"partyArchives",archive.id,type),limit(50))).then(s=>{
      if(!live)return;
      setRows(s.docs.map(d=>({...d.data(),id:d.id})));setCursor(s.docs.at(-1)||null);setMore(s.size===50);
    }).catch(e=>{if(live)setError(e.code||"Učitavanje nije uspelo.");}).finally(()=>{if(live)setBusy(false);});
    return()=>{live=false;};
  },[archive.id,type]);
  async function loadMore() {
    if(!cursor || busy)return;
    setBusy(true);
    try {
      const s=await getDocs(query(collection(db,"partyArchives",archive.id,type),startAfter(cursor),limit(50)));
      setRows(old=>[...old,...s.docs.map(d=>({...d.data(),id:d.id}))]);setCursor(s.docs.at(-1)||null);setMore(s.size===50);
    } catch(e){setError(e.code||"Učitavanje nije uspelo.");} finally{setBusy(false);}
  }
  return <section className="ops-card"><h2>{archive.title}</h2><p>{showTime(archive.createdAt)}</p>
    <div className="ops-cards">{[["Servirano",formatDin(archive.report?.total)],["Porudžbine",archive.counts?.orders||0],["Rezervacije",archive.counts?.reservations||0]].map(([k,v])=><div key={k}><small>{k}</small><strong>{v}</strong></div>)}</div>
    <label className="ops-select">Pregled<select value={type} onChange={e=>setType(e.target.value)}>{archiveCollections.map(k=><option value={k} key={k}>{labels[k]}</option>)}</select></label>
    {error && <p role="alert">{error}</p>}
    {rows.map(r=><article className="ops-order" key={r.id}>
      {type==="orders" ? <><b>Sto {r.table} · {r.status}</b><p>{showTime(r.time)} · {formatDin(orderTotal(r))}</p>{(r.items||[]).map((i,n)=><div key={n}>{i.name} × {i.quantity}</div>)}</>
      : type==="reservations" ? <><b>{r.name}</b><p>{r.eventTitle} · {r.time} · sto {r.table || "—"}</p><p>{r.phone} · {r.status}</p></>
      : type==="tables" ? <><b>Sto {r.id}</b><p>{r.reservationName || "—"} · {r.waiter || "—"}</p></>
      : type==="tableSessions" ? <><b>Sto {r.table}</b><p>{r.status} · {formatDin(r.total)} · {r.waiter || "—"}</p></>
      : <><b>{r.song || r.type || r.status || labels[type]}</b><p>{r.table ? "Sto "+r.table : ""} {r.artist || ""}</p></>}
    </article>)}
    {!busy && !rows.length && <p>Nema zapisa u ovom pregledu.</p>}
    {more && <button disabled={busy} onClick={loadMore}>Učitaj još</button>}
  </section>;
}
function Archives() {
  const {rows,error,loading}=useCollection("partyArchives");
  const [selected,setSelected]=useState("");
  const archives=rows.filter(r=>r.status==="Arhivirano").sort((a,b)=>b.createdAt-a.createdAt);
  const active=archives.find(a=>a.id===selected);
  return <main className="operations-page"><p className="board-eyebrow">Istorija kluba</p><h1>Arhive žurki</h1>
    {error && <p role="alert">Arhive nisu učitane.</p>}{loading && <p>Učitavanje…</p>}
    <div className="ops-cards">{archives.map(a=><article className="ops-card" key={a.id}><h3>{a.title}</h3><p>{showTime(a.createdAt)}</p>
      <strong>{formatDin(a.report?.total)}</strong><button onClick={()=>setSelected(a.id)}>Otvori arhivu</button></article>)}</div>
    {!loading && !archives.length && !error && <p className="board-hint">Još nema završenih arhiva.</p>}
    {active && <Details key={active.id} archive={active}/>}
  </main>;
}
export default function Page() { return <StaffGuard><Archives/></StaffGuard>; }
