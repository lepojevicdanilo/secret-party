"use client";
import { useState } from "react";
import { localDay } from "@/lib/clubStudio";
export default function CalendarView({ events = [], reservations = [], selected = "", onSelect }) {
  const [month,setMonth] = useState(()=>localDay().slice(0,7));
  const first = new Date(month+"-01T12:00:00Z");
  const offset = (first.getUTCDay()+6)%7;
  const count = new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  function step(n) { const d=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+n,1));setMonth(d.toISOString().slice(0,7)); }
  return <section className="studio-calendar">
    <div className="calendar-heading"><button onClick={()=>step(-1)} aria-label="Prethodni mesec">‹</button>
      <b>{first.toLocaleDateString("sr-RS",{month:"long",year:"numeric",timeZone:"UTC"})}</b>
      <button onClick={()=>step(1)} aria-label="Sledeći mesec">›</button></div>
    <div className="calendar-grid">{["Pon","Uto","Sre","Čet","Pet","Sub","Ned"].map(d=><span key={d}>{d}</span>)}
      {Array.from({length:offset},(_,i)=><span key={"blank"+i}/>)}
      {Array.from({length:count},(_,i)=>{
        const day=month+"-"+String(i+1).padStart(2,"0");
        const e=events.filter(x=>x.day===day), r=reservations.filter(x=>x.day===day && x.status!=="Otkazana");
        return <button key={day} aria-pressed={selected===day} onClick={()=>onSelect?.(day)} className={e.length||r.length?"has-event":""}>
          {i+1}<small>{e.length ? e.length+" dog." : ""}{r.length ? " · "+r.length+" rez." : ""}</small></button>;
      })}</div>
  </section>;
}
