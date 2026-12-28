"use client";
import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { localDay } from "@/lib/clubStudio";

export default function ReservationForm({ staff = false, events = [] }) {
  const [form, setForm] = useState({ name:"", phone:"", day:"", time:"", guests:2, source:staff ? "DM" : "Online", eventId:"", note:"" });
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const field = (key, value) => setForm(f => ({ ...f, [key]: value }));
  async function submit(e) {
    e.preventDefault();
    if (!form.name.trim() || form.phone.replace(/\D/g,"").length < 6 || !form.day || !form.time) { setMessage("Proverite ime, telefon, datum i vreme."); return; }
    if (form.day < localDay()) { setMessage("Izaberite današnji ili budući datum."); return; }
    setBusy(true); setMessage("");
    try {
      await addDoc(collection(db, "reservations"), { ...form, name:form.name.trim(), phone:form.phone.trim(), guests:Number(form.guests), status:"Na čekanju", createdAt:Date.now() });
      setMessage(staff ? "Rezervacija je evidentirana." : "Zahtev je poslat. Klub će potvrditi rezervaciju telefonom.");
      setForm(f => ({ ...f, name:"", phone:"", note:"" }));
    } catch { setMessage("Rezervacija nije poslata. Pokušajte ponovo."); }
    finally { setBusy(false); }
  }
  return <form className="studio-form" onSubmit={submit}>
    <label>Ime i prezime<input required maxLength={100} value={form.name} onChange={e => field("name",e.target.value)} autoComplete="name"/></label>
    <label>Telefon<input required type="tel" maxLength={35} value={form.phone} onChange={e => field("phone",e.target.value)} autoComplete="tel" placeholder="+381…"/></label>
    <div className="studio-fields"><label>Datum<input required type="date" value={form.day} onChange={e => field("day",e.target.value)}/></label>
    <label>Vreme<input required type="time" value={form.time} onChange={e => field("time",e.target.value)}/></label></div>
    <label>Broj gostiju<input required type="number" min="1" max="100" value={form.guests} onChange={e => field("guests",e.target.value)}/></label>
    {events.length > 0 && <label>Događaj<select value={form.eventId} onChange={e => field("eventId",e.target.value)}><option value="">Bez izbora</option>{events.map(ev => <option key={ev.id} value={ev.id}>{ev.title} · {ev.day}</option>)}</select></label>}
    {staff && <label>Izvor<select value={form.source} onChange={e => field("source",e.target.value)}><option>DM</option><option>Telefon</option><option>Online</option><option>Lično</option></select></label>}
    <label>Napomena (opciono)<textarea maxLength={500} value={form.note} onChange={e => field("note",e.target.value)}/></label>
    <button disabled={busy}>{staff ? "Evidentiraj rezervaciju" : "Pošalji zahtev"}</button>
    {message && <p role="status">{message}</p>}
  </form>;
}
