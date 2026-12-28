"use client";
import { useState, useRef, useEffect } from "react";
import StaffGuard from "@/components/StaffGuard";
import ServiceQueue, { useServiceRequests } from "@/components/ServiceQueue";
import { useClubData } from "@/lib/useClubData";
import { changeOrderStatus } from "@/lib/clubOperations";
import { formatDin, orderTotal } from "@/lib/orderTotal";
import useOrderSound from "@/lib/useOrderSound";
function WaiterContent() {
  const { orders, tables } = useClubData();
  const requests = useServiceRequests();
  const sound = useOrderSound();
  const [waiter, setWaiter] = useState("all");
  const [error, setError] = useState("");
  const previous = useRef(null);
  const [now, setNow] = useState(null);
  useEffect(() => { const tick = () => setNow(Date.now()); tick(); const timer = setInterval(tick, 15000); return () => clearInterval(timer); }, []);
  const active = orders.filter(o => o.status !== "Servirano" && (!tables[o.table]?.lastSessionId || o.sessionId === tables[o.table]?.activeSessionId))
    .filter(o => waiter === "all" || (tables[o.table]?.waiter || "") === waiter)
    .sort((a,b) => a.time - b.time);
  const signal = active.map(o => o.id).concat(requests.filter(r => waiter === "all" || tables[r.table]?.waiter === waiter).map(r => r.id)).sort().join(",");
  useEffect(() => {
    if (previous.current !== null && signal.split(",").some(id => id && !previous.current.split(",").includes(id))) sound.notify();
    previous.current = signal;
  }, [signal, sound.notify]);
  async function advance(order) {
    try { setError(""); await changeOrderStatus(order, order.status === "Čeka" ? "U pripremi" : "Servirano"); }
    catch { setError("Status nije sačuvan. Pokušajte ponovo."); }
  }
  const names = [...new Set(Object.values(tables).map(t => t.waiter).filter(Boolean))].sort();
  return <main className="operations-page waiter-page">
    <div className="ops-heading"><div><p className="board-eyebrow">Osoblje</p><h1>Konobarski prikaz</h1></div>
      <button onClick={sound.toggle}>{sound.enabled ? "Isključi zvuk" : "Uključi zvuk"}</button></div>
    {sound.error && <p role="alert">Pregledač nije omogućio zvuk.</p>}
    <label className="ops-select">Konobar<select value={waiter} onChange={e => setWaiter(e.target.value)}>
      <option value="all">Svi stolovi</option><option value="">Nedodeljeni</option>{names.map(n => <option key={n} value={n}>{n}</option>)}
    </select></label>
    <ServiceQueue requests={requests} tablesState={tables} waiter={waiter} />
    <h2>Aktivne porudžbine · {active.length}</h2>
    {error && <p role="alert">{error}</p>}
    <div className="ops-cards">{active.map(o => <article className="ops-card" key={o.id}>
      <p className="board-eyebrow">{o.status} · {tables[o.table]?.waiter || "Nedodeljeno"}</p>
      <h3>Sto {o.table}</h3>
      {now && Number(o.time) > 0 && <p>{Math.max(0, Math.floor((now - Number(o.time)) / 60000))} min od porudžbine</p>}
      {(o.items || []).map((i,n) => <div key={n}>{i.name} × {i.quantity}</div>)}
      <strong>{formatDin(orderTotal(o))}</strong>
      <button onClick={() => advance(o)}>{o.status === "Čeka" ? "Prebaci u pripremu" : "Označi servirano"}</button>
    </article>)}</div>
    {!active.length && <p className="board-hint">Nema aktivnih porudžbina.</p>}
  </main>;
}
export default function WaiterPage() { return <StaffGuard><WaiterContent /></StaffGuard>; }
