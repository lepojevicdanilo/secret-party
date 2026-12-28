"use client";
import { useState } from "react";
import Link from "next/link";
import { useCollection, localDay } from "@/lib/clubStudio";
import PartyWall from "@/components/PartyWall";
function dateParts(day) {
  const d=new Date(day+"T12:00:00Z");
  if (Number.isNaN(d.getTime())) return ["",""];
  return [d.toLocaleDateString("sr-RS",{day:"2-digit",timeZone:"UTC"}),d.toLocaleDateString("sr-RS",{month:"short",timeZone:"UTC"})];
}
export default function EventShowcase() {
  const {rows,error,loading}=useCollection("clubEvents");
  const [selected,setSelected]=useState("");
  const events=rows.filter(e=>e.published && e.day>=localDay()).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
  return <div className="event-showcase">
    <header className="showcase-heading"><p className="sp-eyebrow">Secret Party · Program</p><h1>Događaji</h1>
      <p>Pronađite sledeću žurku i rezervišite svoj sto.</p></header>
    {events.length>0 && <label className="studio-event-filter">Prikaži žurku<select value={selected} onChange={e=>setSelected(e.target.value)}>
      <option value="">Sve žurke</option>{events.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label>}
    {loading && <p role="status">Učitavanje događaja…</p>}
    {error && <p role="alert">Događaji nisu učitani.</p>}
    {!loading && !error && !events.length && <p className="board-hint">Trenutno nema najavljenih žurki.</p>}
    <div className="event-cards">{events.filter(e=>!selected || e.id===selected).map(e=>{
      const [day,month]=dateParts(e.day);
      return <article className="event-card" key={e.id}><div className="event-cover" aria-hidden="true"><span>SECRET PARTY · LIVE</span></div><div className="event-date"><b>{day}</b><span>{month}</span></div>
        <div><p className="sp-eyebrow">Početak · {e.time}</p><h2>{e.title}</h2><p>{e.description}</p>
          <Link className="showcase-link" href={"/rezervacije?event="+encodeURIComponent(e.id)}>Rezerviši sto</Link></div></article>;
    })}</div>
    <div className="showcase-secondary"><Link href="/galerija">Pogledaj galeriju žurki</Link></div>
    <PartyWall/>
  </div>;
}
