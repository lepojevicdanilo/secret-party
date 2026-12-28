"use client";
import { useEffect, useRef, useState } from "react";
import { localDay } from "@/lib/clubStudio";
function parse(day) { return new Date((day || localDay())+"T12:00:00Z"); }
function iso(d) { return d.toISOString().slice(0,10); }
export default function DatePicker({ value = "", onChange, label = "Datum", clearable = true }) {
  const [open,setOpen]=useState(false);
  const [month,setMonth]=useState("");
  const root=useRef(null);
  useEffect(()=>{
    if(!open) return;
    function outside(e) { if(!root.current?.contains(e.target)) setOpen(false); }
    function key(e) { if(e.key==="Escape") setOpen(false); }
    document.addEventListener("pointerdown",outside); document.addEventListener("keydown",key);
    return()=>{document.removeEventListener("pointerdown",outside);document.removeEventListener("keydown",key);};
  },[open]);
  const first=parse((month || value || localDay()).slice(0,7)+"-01");
  const offset=(first.getUTCDay()+6)%7;
  const count=new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+1,0)).getUTCDate();
  function step(n) { setMonth(iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth()+n,1))).slice(0,7)); }
  function choose(day) { onChange(day);setOpen(false); }
  const display=value ? value.split("-").reverse().join(".") + "." : "Izaberi datum";
  return <div className="modern-date" ref={root}>
    <span className="date-label">{label}</span>
    <button type="button" className="date-trigger" aria-expanded={open} onClick={()=>{if(!open)setMonth((value || localDay()).slice(0,7));setOpen(!open);}}>
      <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true"><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></svg>{display}
    </button>
    {open && <div className="date-popover">
      <div className="date-month"><button type="button" onClick={()=>step(-1)} aria-label="Prethodni mesec">‹</button>
        <b>{first.toLocaleDateString("sr-RS",{month:"long",year:"numeric",timeZone:"UTC"})}</b>
        <button type="button" onClick={()=>step(1)} aria-label="Sledeći mesec">›</button></div>
      <div className="date-days">{["P","U","S","Č","P","S","N"].map((d,i)=><span key={"w"+i}>{d}</span>)}
        {Array.from({length:offset},(_,i)=><span key={"b"+i}/>)}
        {Array.from({length:count},(_,i)=>{
          const day=iso(new Date(Date.UTC(first.getUTCFullYear(),first.getUTCMonth(),i+1,12)));
          return <button type="button" key={day} aria-pressed={value===day} className={day===localDay()?"today":""} onClick={()=>choose(day)}>{i+1}</button>;
        })}</div>
      <div className="date-footer"><button type="button" onClick={()=>choose(localDay())}>Danas</button>
        {clearable && <button type="button" onClick={()=>choose("")}>Obriši izbor</button>}</div>
    </div>}
  </div>;
}
