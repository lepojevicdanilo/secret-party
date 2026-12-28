"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot, doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { requestLabels } from "@/lib/clubOperations";

export function useServiceRequests() {
  const [requests, setRequests] = useState([]);
  useEffect(() => onSnapshot(collection(db, "serviceRequests"), snap => {
    setRequests(snap.docs.map(entry => ({ id: entry.id, ...entry.data() }))
      .filter(entry => entry.status === "Novo").sort((a, b) => a.time - b.time));
  }, () => setRequests([])), []);
  return requests;
}

export default function ServiceQueue({ requests, tablesState = {}, waiter = "all" }) {
  const visible = requests.filter(request => waiter === "all" || (tablesState[request.table]?.waiter || "") === waiter);
  async function resolve(id) {
    await updateDoc(doc(db, "serviceRequests", id), { status: "Rešeno", resolvedAt: Date.now() });
  }
  return (
    <section className="service-queue">
      <div className="stock-alert-heading"><div><p className="board-eyebrow">Uživo</p><h2>Pozivi gostiju</h2></div><span className="board-live">{visible.length} novih</span></div>
      {visible.length ? <div className="service-list">{visible.map(request => (
        <article key={request.id} className="service-item">
          <div><strong>Sto {request.table}</strong><p>{requestLabels[request.type] || request.type} · {Math.max(0, Math.floor((Date.now() - Number(request.time || Date.now())) / 60000))} min{tablesState[request.table]?.waiter ? " · " + tablesState[request.table].waiter : ""}</p></div>
          <button onClick={() => resolve(request.id)}>Rešeno</button>
        </article>
      ))}</div> : <p className="board-hint">Trenutno nema poziva.</p>}
    </section>
  );
}
