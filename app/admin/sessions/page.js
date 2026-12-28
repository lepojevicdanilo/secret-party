"use client";
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import StaffGuard from "@/components/StaffGuard";
import { formatDin, orderTotal } from "@/lib/orderTotal";
import { useClubData } from "@/lib/useClubData";
import { currentTableOrders, sumOrders } from "@/lib/clubOperations";
function SessionsContent() {
  const [sessions, setSessions] = useState([]);
  const { orders, tables } = useClubData();
  useEffect(() => onSnapshot(collection(db, "tableSessions"), snap => setSessions(snap.docs.map(d => ({ id: d.id, ...d.data() })).sort((a,b) => b.startedAt - a.startedAt))), []);
  return <main className="operations-page"><p className="board-eyebrow">Evidencija</p><h1>Sesije stolova</h1>
    <div className="ops-cards">{sessions.map(s => <article className="ops-card" key={s.id}>
      <p className="board-eyebrow">{s.status}</p><h3>Sto {s.table}</h3>
      <p>{s.startedAt ? new Date(s.startedAt).toLocaleString("sr-RS") : "Bez datuma"}</p>
      <p>Konobar: {s.waiter || "Nedodeljeno"}</p>
      <strong>{formatDin(s.status === "Zatvorena" ? s.total : sumOrders(currentTableOrders(orders, s.table, tables[s.table] || {})))}</strong>
      <details className="session-details"><summary>Porudžbine sesije</summary>{orders.filter(o => o.sessionId === s.id).sort((a,b) => a.time - b.time).map(o => <div className="report-line" key={o.id}><span>#{o.id.slice(0,6)} · {o.status}</span><b>{formatDin(orderTotal(o))}</b></div>)}</details>
      {s.closedAt && <p>Zatvoreno {new Date(s.closedAt).toLocaleString("sr-RS")}</p>}
    </article>)}</div>{!sessions.length && <p className="board-hint">Još nema sačuvanih sesija.</p>}
  </main>;
}
export default function SessionsPage() { return <StaffGuard><SessionsContent /></StaffGuard>; }
