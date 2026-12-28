"use client";
import { useCollection } from "@/lib/clubStudio";
import { formatDin } from "@/lib/orderTotal";
export default function VipProfiles() {
  const {rows:tables} = useCollection("tables");
  const {rows:sessions} = useCollection("tableSessions");
  const vip = tables.filter(t=>t.zone==="VIP" || t.vipLabel);
  return <section className="ops-card"><h2>VIP profili stolova</h2>
    <p className="board-hint">Oznaku i omiljena pića uredite u detaljima stola.</p>
    <div className="ops-cards">{vip.map(t=>{
      const history=sessions.filter(s=>String(s.table)===t.id && s.status==="Zatvorena");
      return <article className="ops-card" key={t.id}><h3>{t.vipLabel || "Sto "+t.id}</h3>
        <p>Sto {t.id} · {history.length} završenih sesija</p><p>Omiljeno: {t.favoriteDrinks || "—"}</p>
        <strong>{formatDin(history.reduce((sum,s)=>sum+Number(s.total||0),0))}</strong></article>;
    })}</div>{!vip.length && <p>Nema označenih VIP stolova.</p>}
  </section>;
}
