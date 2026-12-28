"use client";
import { useState } from "react";
import { doc, getDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import StaffGuard from "@/components/StaffGuard";
import DeleteAction from "@/components/DeleteAction";
import PartyReset from "@/components/PartyReset";
import ReservationForm from "@/components/ReservationForm";
import { useCollection } from "@/lib/clubStudio";

function Content() {
  const { rows, error } = useCollection("reservations");
  const { rows: events } = useCollection("clubEvents");
  const [eventId, setEventId] = useState("");
  const [filter, setFilter] = useState("Aktivne");
  const [tables, setTables] = useState({});
  const [message, setMessage] = useState("");
  const visible = rows.filter(r => (!eventId || (eventId === "legacy" ? !r.eventId : r.eventId === eventId)) &&
    (filter === "Sve" || (filter === "Aktivne" ? ["Na čekanju","Potvrđena"].includes(r.status) : r.status === filter)))
    .sort((a,b) => (a.eventTitle || "").localeCompare(b.eventTitle || "") || (a.time || "").localeCompare(b.time || ""));
  async function remove(r) {
    try {
      const batch=writeBatch(db);
      if(r.table) { const ref=doc(db,"tables",String(r.table)), snap=await getDoc(ref);
        if(snap.data()?.reservationId===r.id) batch.set(ref,{reservationId:null,reservationName:"",occupied:Boolean(snap.data()?.activeSessionId)},{merge:true}); }
      batch.delete(doc(db,"reservations",r.id)); await batch.commit();setMessage("Rezervacija je obrisana.");
    } catch(err) {setMessage("Brisanje nije uspelo. "+(err.code || ""));}
  }
  async function change(r, status) {
    const table = tables[r.id] ?? r.table ?? "";
    if (status === "Potvrđena" && (!Number.isInteger(Number(table)) || Number(table) < 1 || Number(table) > 70)) { setMessage("Izaberi broj stola od 1 do 70."); return; }
    if (status === "Potvrđena" && rows.some(x => x.id !== r.id && x.status === "Potvrđena" && x.day === r.day && String(x.table) === String(table) && x.time === r.time)) { setMessage("Sto je već potvrđen u tom terminu."); return; }
    try {
      const batch=writeBatch(db);
      if(r.table && (status!=="Potvrđena" || String(r.table)!==String(table))) {
        const oldRef=doc(db,"tables",String(r.table)), old=await getDoc(oldRef);
        if(old.data()?.reservationId===r.id) batch.set(oldRef,{reservationId:null,reservationName:"",occupied:Boolean(old.data()?.activeSessionId)},{merge:true});
      }
      batch.update(doc(db,"reservations",r.id), { status, table:String(table), updatedAt:Date.now() });
      if(status==="Potvrđena") batch.set(doc(db,"tables",String(table)),{
        reservationId:r.id,reservationName:r.name,occupied:true
      },{merge:true});
      await batch.commit(); setMessage(status==="Potvrđena" ? "Rezervacija je potvrđena i sto je označen kao zauzet." : "Status je sačuvan.");
    }
    catch { setMessage("Izmena nije sačuvana."); }
  }
  return <main className="operations-page"><p className="board-eyebrow">Osoblje</p><h1>Rezervacije po žurkama</h1>
    <div className="ops-controls"><label>Žurka<select value={eventId} onChange={e => setEventId(e.target.value)}>
      <option value="">Sve žurke</option>{events.map(ev=><option key={ev.id} value={ev.id}>{ev.title}</option>)}
      {rows.some(r=>!r.eventId) && <option value="legacy">Bez povezane žurke</option>}
    </select></label>
      <label>Status<select value={filter} onChange={e => setFilter(e.target.value)}>{["Aktivne","Na čekanju","Potvrđena","Otkazana","Sve"].map(x => <option key={x}>{x}</option>)}</select></label></div>
    {error && <p role="alert">Pregled rezervacija nije dostupan.</p>}{message && <p role="status">{message}</p>}
    <div className="ops-cards">{visible.map(r => <article className="ops-card" key={r.id}>
      <p className="board-eyebrow">{r.status} · {r.source}</p><h3>{r.name}</h3><p>{r.eventTitle || events.find(e=>e.id===r.eventId)?.title || "Bez povezane žurke"} · {r.time} · {r.guests} gostiju</p>
      <p><a href={"tel:"+r.phone}>{r.phone}</a></p>{r.note && <p>{r.note}</p>}
      <label>Sto<input type="number" min="1" max="70" value={tables[r.id] ?? r.table ?? ""} onChange={e => setTables(t => ({...t,[r.id]:e.target.value}))}/></label>
      <div className="ops-actions"><button onClick={() => change(r,"Potvrđena")}>Potvrdi</button><button onClick={() => change(r,"Otkazana")}>Otkaži</button><DeleteAction name="rezervaciju" onDelete={()=>remove(r)}/></div>
    </article>)}</div>
    {!visible.length && <p className="board-hint">Nema rezervacija za izabrani prikaz.</p>}
    <PartyReset/>
    <section className="ops-card"><h2>Unesi rezervaciju iz DM-a ili telefona</h2><ReservationForm staff events={events}/></section>
  </main>;
}
export default function Page() { return <StaffGuard><Content/></StaffGuard>; }
