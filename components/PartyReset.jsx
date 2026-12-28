"use client";
import { useState } from "react";
import Link from "next/link";
import { useCollection } from "@/lib/clubStudio";
import { archiveAndReset } from "@/lib/partyArchive";

export default function PartyReset() {
  const {rows:events}=useCollection("clubEvents");
  const [open,setOpen]=useState(false);
  const [title,setTitle]=useState("");
  const [word,setWord]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function reset() {
    if(word!=="RESET" || !title.trim() || busy) return;
    setBusy(true);setMessage("");
    try {
      await archiveAndReset(title.trim(),setMessage);
      setMessage("Žurka je arhivirana i aktivni podaci su resetovani.");setOpen(false);setWord("");setTitle("");
    } catch(err) {
      setMessage("Postupak nije završen. Proverite arhive pre ponavljanja. "+(err.code || ""));
    } finally {setBusy(false);}
  }
  return <section className="ops-card reset-panel"><h2>Arhiviraj žurku</h2>
    <p>Čuva rezervacije, porudžbine, pozive i pregled stolova u arhivi, pa resetuje aktivne podatke. Pića i inventar ostaju.</p>
    <div className="ops-actions"><Link href="/admin/archives">Otvori arhive</Link></div>
    {!open ? <button onClick={()=>{setOpen(true);setMessage("");}}>Arhiviraj i resetuj</button> :
      <div className="reset-confirm">
        <strong>Arhivira se sve od prethodnog reseta. Zaustavite prijem porudžbina pre reseta.</strong>
        <label>Naziv arhive<select value={events.some(e=>e.title===title)?title:""} onChange={e=>setTitle(e.target.value)}>
          <option value="">Izaberi žurku</option>{events.map(e=><option key={e.id} value={e.title}>{e.title}</option>)}</select></label>
        <label>Ime arhive<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Naziv žurke"/></label>
        <label>Upišite RESET za potvrdu<input value={word} onChange={e=>setWord(e.target.value)} disabled={busy}/></label>
        <div className="ops-actions"><button disabled={busy || word!=="RESET" || !title.trim()} onClick={reset}>{busy?"U toku…":"Sačuvaj arhivu i resetuj"}</button>
          <button disabled={busy} onClick={()=>{setOpen(false);setWord("");setMessage("");}}>Otkaži</button></div></div>}
    {message && <p role="status">{message}</p>}
  </section>;
}
