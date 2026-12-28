"use client";
import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useCollection, activeOffer } from "@/lib/clubStudio";
import { formatDin, orderTotal } from "@/lib/orderTotal";

const pairings = [
  [/džek|djek|jack|viski|whisky/i,/koka|coca|cola|kola/i],
  [/vodka|votka/i,/sok od narand|orange|tonik/i],
  [/gin/i,/tonik|tonic/i],
  [/rum/i,/cola|kola/i]
];
export default function GuestExtras({ tableId, tableState, menu, cart, onAdd }) {
  const [billOpen,setBillOpen] = useState(false);
  const [orders,setOrders] = useState([]);
  const [billError,setBillError] = useState(false);
  const { rows: offers } = useCollection("clubOffers");
  useEffect(() => onSnapshot(query(collection(db,"orders"),where("table","==",String(tableId))), snap => {
    setOrders(snap.docs.map(d=>({id:d.id,...d.data()}))); setBillError(false);
  },()=>setBillError(true)),[tableId]);
  const current = orders.filter(o => tableState.activeSessionId ? o.sessionId===tableState.activeSessionId : !tableState.lastSessionId && !o.sessionId);
  const suggested = useMemo(() => {
    const rules = pairings.filter(([base])=>cart.some(i=>base.test(i.name)));
    return menu.filter(i=>rules.some(([,pair])=>pair.test(i.name)) && !cart.some(c=>c.id===i.id)).slice(0,3);
  },[cart,menu]);
  const highlights = offers.filter(o=>activeOffer(o));
  return <div className="guest-extras">
    <button className="guest-bill-button" onClick={()=>setBillOpen(true)}>Pregled računa stola</button>
    {highlights.length>0 && <section className="guest-offers"><h2>Istaknuto večeras</h2>{highlights.map(o=><p key={o.id}><b>{o.title}</b> · {o.description}</p>)}</section>}
    {suggested.length>0 && <section className="guest-offers"><h2>Uz vašu porudžbinu</h2><div className="studio-list">{suggested.map(i=><button key={i.id} onClick={()=>onAdd(i)}>{i.name} · {formatDin(i.price)} +</button>)}</div></section>}
    {billOpen && <div className="ops-overlay" onClick={()=>setBillOpen(false)}><section className="ops-dialog" role="dialog" aria-modal="true" aria-label="Račun stola" onClick={e=>e.stopPropagation()}>
      <div className="ops-heading"><h2>Račun · sto {tableId}</h2><button onClick={()=>setBillOpen(false)}>Zatvori</button></div>
      {billError && <p>Račun trenutno nije dostupan.</p>}
      {current.map(o=><article className="ops-order" key={o.id}><b>{o.status}</b>{(o.items||[]).map((i,n)=><div className="report-line" key={n}><span>{i.name} × {i.quantity}</span><b>{formatDin(i.price*i.quantity)}</b></div>)}</article>)}
      {!current.length && !billError && <p>Još nema porudžbina za ovu sesiju.</p>}
      <div className="table-consumption"><span>Ukupno evidentirano</span><strong>{formatDin(current.reduce((s,o)=>s+orderTotal(o),0))}</strong></div>
      <p className="board-hint">Informativni pregled. Za naplatu pozovite konobara.</p>
    </section></div>}
  </div>;
}
