"use client";
import { useState } from "react";
import { doc, updateDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import StaffGuard from "@/components/StaffGuard";
import CalendarView from "@/components/CalendarView";
import ReservationForm from "@/components/ReservationForm";
import { useCollection, localDay } from "@/lib/clubStudio";
function Content() {
  const { rows, error } = useCollection("reservations");
  const { rows: events } = useCollection("clubEvents");
  const [day, setDay] = useState("");
  const [filter, setFilter] = useState("Aktivne");
  const [tables, setTables] = useState({});
  const [message, setMessage] = useState("");
  const visible = rows.filter(r => (!day || r.day === day) && (filter === "Sve" || (filter === "Aktivne" ? ["Na čekanju","Potvrđena"].includes(r.status) : r.status === filter)))
    .sort((a,b) => (a.day+a.time).localeCompare(b.day+b.time));
  async function change(r, status) {
    const table = tables[r.id] ?? r.table ?? "";
    if (status === "Potvrđena" && (!table || Number(table) < 1 || Number(table) > 70)) { setMessage("Izaberi broj stola od 1 do 70."); return; }
    if (status === "Potvrđena" && rows.some(x => x.id !== r.id && x.status === "Potvrđena" && x.day === r.day && String(x.table) === String(table) && x.time === r.time)) { setMessage("Sto je već potvrđen u tom terminu."); return; }
    try { await updateDoc(doc(db,"reservations",r.id), { status, table:String(table), updatedAt:Date.now() }); setMessage("Status je sačuvan."); }
    catch { setMessage("Izmena nije sačuvana."); }
  }
  return <main className="operations-page"><p className="board-eyebrow">Osoblje</p><h1>Rezervacije i kalendar</h1>
    <CalendarView events={events} reservations={rows} selected={day} onSelect={setDay}/>
    <div className="ops-controls"><label>Datum<input type="date" value={day} onChange={e => setDay(e.target.value)}/></label>
      <label>Status<select value={filter} onChange={e => setFilter(e.target.value)}>{["Aktivne","Na čekanju","Potvrđena","Otkazana","Sve"].map(x => <option key={x}>{x}</option>)}</select></label>
      <button onClick={() => setDay(localDay())}>Danas</button><button onClick={() => setDay("")}>Svi datumi</button></div>
    {error && <p role="alert">Pregled rezervacija nije dostupan.</p>}{message && <p role="status">{message}</p>}
    <div className="ops-cards">{visible.map(r => <article className="ops-card" key={r.id}>
      <p className="board-eyebrow">{r.status} · {r.source}</p><h3>{r.name}</h3><p>{r.day} · {r.time} · {r.guests} gostiju</p>
      <p><a href={"tel:"+r.phone}>{r.phone}</a></p>{r.note && <p>{r.note}</p>}
      <label>Sto<input type="number" min="1" max="70" value={tables[r.id] ?? r.table ?? ""} onChange={e => setTables(t => ({...t,[r.id]:e.target.value}))}/></label>
      <div className="ops-actions"><button onClick={() => change(r,"Potvrđena")}>Potvrdi</button><button onClick={() => change(r,"Otkazana")}>Otkaži</button></div>
    </article>)}</div>
    {!visible.length && <p className="board-hint">Nema rezervacija za izabrani prikaz.</p>}
    <section className="ops-card"><h2>Unesi rezervaciju iz DM-a ili telefona</h2><ReservationForm staff events={events}/></section>
  </main>;
}
export default function Page() { return <StaffGuard><Content/></StaffGuard>; }
