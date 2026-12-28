"use client";
import { useEffect, useState, useRef } from "react";
import { collection, doc, onSnapshot, setDoc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import TableBoard from "@/components/TableBoard";
import StaffGuard from "@/components/StaffGuard";
import ServiceQueue, { useServiceRequests } from "@/components/ServiceQueue";
import { currentTableOrders, sumOrders, startTableSession, closeTableSession } from "@/lib/clubOperations";
import { formatDin, orderTotal } from "@/lib/orderTotal";

const tables = Array.from({ length: 70 }, (_, i) => i + 1);
function TablesContent() {
  const [states, setStates] = useState({});
  const [orders, setOrders] = useState([]);
  const [selected, select] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const requests = useServiceRequests();
  const openedFromLink = useRef(false);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => onSnapshot(collection(db, "tables"), snap => { setStates(Object.fromEntries(snap.docs.map(d => [d.id, d.data()]))); setLoaded(true); }), []);
  useEffect(() => onSnapshot(collection(db, "orders"), snap => setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })))), []);
  function open(table) {
    const state = states[table] || {};
    setForm({ reservationName: state.reservationName || "", waiter: state.waiter || "", zone: state.zone || "Glavna sala", floorPosition: state.floorPosition || "", vipLabel: state.vipLabel || "", favoriteDrinks: state.favoriteDrinks || "" });
    setError(""); select(table);
  }
  useEffect(() => {
    if (!loaded || openedFromLink.current) return;
    openedFromLink.current = true;
    const n = Number(new URLSearchParams(window.location.search).get("table"));
    if (Number.isInteger(n) && n >= 1 && n <= 70) open(n);
  }, [loaded]);
  const state = states[selected] || {};
  const current = selected ? currentTableOrders(orders, selected, state) : [];
  const pending = current.some(o => o.status !== "Servirano");
  async function run(action) {
    if (busy) return;
    setBusy(true); setError("");
    try { await action(); } catch { setError("Izmena nije sačuvana. Pokušajte ponovo."); }
    finally { setBusy(false); }
  }
  async function save() {
    await setDoc(doc(db, "tables", String(selected)), { ...form, occupied: Boolean(form.reservationName || state.activeSessionId) }, { merge: true });
    if (state.activeSessionId) await updateDoc(doc(db, "tableSessions", state.activeSessionId), { waiter: form.waiter });
  }
  function field(key, value) { setForm(prev => ({ ...prev, [key]: value })); }
  return <main className="operations-page">
    <TableBoard tables={tables} tablesState={states} orders={orders} requests={requests} onSelect={open} />
    <ServiceQueue requests={requests} tablesState={states} />
    {selected && <div className="ops-overlay" onClick={() => !busy && select(null)}>
      <section className="ops-dialog" role="dialog" aria-modal="true" aria-label={"Sto " + selected} onClick={e => e.stopPropagation()}>
        <div className="ops-heading"><div><p className="board-eyebrow">Upravljanje stolom</p><h2>Sto {selected}</h2></div><button onClick={() => select(null)} disabled={busy}>Zatvori</button></div>
        <div className="ops-fields">
          <label>Ime rezervacije<input value={form.reservationName} onChange={e => field("reservationName", e.target.value)} /></label>
          <label>Konobar<input value={form.waiter} onChange={e => field("waiter", e.target.value)} /></label>
          <label>Zona<select value={form.zone} onChange={e => field("zone", e.target.value)}><option>Glavna sala</option><option>VIP</option><option>Bašta</option></select></label>
          <label>VIP oznaka<input value={form.vipLabel || ""} onChange={e => field("vipLabel", e.target.value)}/></label>
          <label>Omiljena pića<input value={form.favoriteDrinks || ""} onChange={e => field("favoriteDrinks", e.target.value)}/></label>
          <label>Redosled na mapi<input type="number" min="1" value={form.floorPosition} onChange={e => field("floorPosition", e.target.value)} /></label>
        </div>
        <div className="ops-actions"><button disabled={busy} onClick={() => run(save)}>Sačuvaj podatke</button></div>
        <div className="ops-actions">
          {!state.activeSessionId ? <button disabled={busy} onClick={() => run(async () => { await save(); await startTableSession(selected, form.waiter, state.lastSessionId ? [] : current); })}>Započni sesiju</button>
            : <button disabled={busy || pending || requests.some(r => Number(r.table) === selected && r.sessionId === state.activeSessionId)} onClick={() => run(() => closeTableSession(selected, state.activeSessionId, current))}>Zatvori sesiju</button>}
          {!state.activeSessionId && <button disabled={busy} onClick={() => run(async () => { field("reservationName", ""); await setDoc(doc(db, "tables", String(selected)), { reservationName: "", occupied: false }, { merge: true }); })}>Očisti rezervaciju</button>}
        </div>
        {state.activeSessionId && pending && <p className="board-hint">Prvo servirajte sve porudžbine.</p>}
        <div className="table-consumption"><span>Potrošnja trenutne sesije</span><strong>{formatDin(sumOrders(current))}</strong></div>
        {current.map(o => <div className="ops-order" key={o.id}><strong>#{o.id.slice(0,6)} · {o.status}</strong>{(o.items || []).map((i, n) => <div key={n}>{i.name} × {i.quantity}</div>)}<b>{formatDin(orderTotal(o))}</b></div>)}
        {error && <p role="alert">{error}</p>}
      </section>
    </div>}
  </main>;
}
export default function TablesPage() { return <StaffGuard><TablesContent /></StaffGuard>; }
