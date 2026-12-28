"use client";
import { useEffect, useState } from "react";
import StaffGuard from "@/components/StaffGuard";
import { useClubData } from "@/lib/useClubData";
function TvContent() {
  const { orders } = useClubData();
  const [now, setNow] = useState(null);
  useEffect(() => { const tick = () => setNow(Date.now()); tick(); const timer = setInterval(tick, 15000); return () => clearInterval(timer); }, []);
  const active = orders.filter(o => o.status === "Čeka" || o.status === "U pripremi").sort((a,b) => a.time - b.time);
  async function fullscreen() { try { if (document.fullscreenElement) await document.exitFullscreen(); else await document.documentElement.requestFullscreen(); } catch {} }
  return <main className="tv-board">
    <header><div><p className="board-eyebrow">Secret Party · uživo</p><h1>Porudžbine</h1></div>
      <button onClick={fullscreen}>Ceo ekran</button></header>
    <div className="tv-columns">{["Čeka", "U pripremi"].map(status => <section key={status}>
      <h2>{status}</h2><div className="ops-cards">{active.filter(o => o.status === status).map(o => {
        const minutes = now && Number(o.time) ? Math.max(0, Math.floor((now - Number(o.time)) / 60000)) : 0;
        return <article className={"ops-card " + (minutes >= 10 ? "tv-hot" : "")} key={o.id}><h3>Sto {o.table}</h3>
          <p>{minutes} min {minutes >= 10 ? "· HOT" : ""}</p>{(o.items || []).map((i,n) => <div key={n}>{i.name} × {i.quantity}</div>)}</article>;
      })}</div></section>)}</div>
  </main>;
}
export default function TvPage() { return <StaffGuard><TvContent /></StaffGuard>; }
