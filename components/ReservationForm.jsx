"use client";
import { useEffect, useRef, useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { localDay } from "@/lib/clubStudio";
import TimeSelect from "@/components/TimeSelect";

export default function ReservationForm({ staff = false, events = [] }) {
  const [form, setForm] = useState({ name:"", phone:"", time:"", guests:2, source:staff ? "DM" : "Online", eventId:"", note:"" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const field = (key, value) => setForm(f => ({ ...f, [key]:value }));
  const available = events.filter(e=>e.published && e.day >= localDay()).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
  const preselected = useRef(false);
  useEffect(() => {
    if (staff || preselected.current || !events.length) return;
    const id = new URLSearchParams(window.location.search).get("event");
    const event = events.find(e=>e.id===id && e.published && e.day>=localDay());
    if (event) setForm(f=>({...f,eventId:event.id,time:event.time || ""}));
    preselected.current = true;
  }, [events, staff]);
  function selectEvent(id) {
    const event = available.find(e=>e.id===id);
    setForm(f=>({...f,eventId:id,time:event?.time || ""}));
  }
  async function submit(e) {
    e.preventDefault();
    const event = available.find(ev=>ev.id===form.eventId);
    if (!event || !form.name.trim() || form.phone.replace(/\D/g,"").length < 6 || !form.time) {
      setMessage("Izaberite žurku i proverite ime, telefon i vreme."); return;
    }
    setBusy(true); setMessage("");
    try {
      await addDoc(collection(db, "reservations"), { ...form, day:event.day, eventTitle:event.title,
        name:form.name.trim(), phone:form.phone.trim(), guests:Number(form.guests), status:"Na čekanju", createdAt:Date.now() });
      setMessage(staff ? "Rezervacija je evidentirana." : "Zahtev je poslat. Klub će potvrditi rezervaciju telefonom.");
      setForm(f => ({ ...f, name:"", phone:"", note:"" }));
    } catch (err) { setMessage("Rezervacija nije poslata. " + (err.code ? "Kod greške: " + err.code : "Pokušajte ponovo.")); }
    finally { setBusy(false); }
  }
  return <form className="studio-form" onSubmit={submit}>
    <label>Žurka<select required value={form.eventId} onChange={e=>selectEvent(e.target.value)}>
      <option value="">Izaberi naziv žurke</option>{available.map(ev=><option key={ev.id} value={ev.id}>{ev.title}</option>)}
    </select></label>
    {!available.length && <p role="status">Trenutno nema najavljenih žurki za rezervaciju.</p>}
    <label>Ime i prezime<input required maxLength={100} value={form.name} onChange={e=>field("name",e.target.value)} autoComplete="name"/></label>
    <label>Telefon<input required type="tel" maxLength={35} value={form.phone} onChange={e=>field("phone",e.target.value)} autoComplete="tel" placeholder="+381…"/></label>
    <TimeSelect value={form.time} onChange={v=>field("time",v)} required label="Vreme dolaska"/>
    <label>Broj gostiju<input required type="number" min="1" max="100" value={form.guests} onChange={e=>field("guests",e.target.value)}/></label>
    {staff && <label>Izvor<select value={form.source} onChange={e=>field("source",e.target.value)}><option>DM</option><option>Telefon</option><option>Online</option><option>Lično</option></select></label>}
    <label>Napomena (opciono)<textarea maxLength={500} value={form.note} onChange={e=>field("note",e.target.value)}/></label>
    <button disabled={busy || !available.length}>{staff ? "Evidentiraj rezervaciju" : "Pošalji zahtev"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
