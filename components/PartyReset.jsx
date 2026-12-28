"use client";
import { useState } from "react";
import { collection, doc, getDocs, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function PartyReset() {
  const [open,setOpen]=useState(false);
  const [word,setWord]=useState("");
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function reset() {
    if(word!=="RESET" || busy) return;
    setBusy(true);setMessage("");
    let completed=0;
    try {
      const snapshots=[];
      for(const name of ["partyNights","reservations","tableSessions","serviceRequests","partyWall","orders","tables"]) {
        snapshots.push([name,await getDocs(collection(db,name))]);
      }
      for(const [name,snap] of snapshots.filter(([name])=>name!=="tables")) {
        for(let i=0;i<snap.docs.length;i+=400) {
          const batch=writeBatch(db);
          for(const d of snap.docs.slice(i,i+400)) batch.delete(d.ref);
          await batch.commit(); completed++;
        }
      }
      const tables=snapshots.find(([name])=>name==="tables")[1];
      for(let i=0;i<tables.docs.length;i+=400) {
        const batch=writeBatch(db);
        for(const d of tables.docs.slice(i,i+400)) batch.set(d.ref,{
          occupied:false,reservationName:"",reservationId:null,activeSessionId:null,lastSessionId:null,waiter:""
        },{merge:true});
        await batch.commit(); completed++;
      }
      setMessage("Žurka je resetovana. Pića i inventar su sačuvani.");setOpen(false);setWord("");
    } catch(err) {
      setMessage("Reset nije završen. " + (completed ? "Deo podataka je već obrisan. " : "") + (err.code || "Pokušajte ponovo."));
    } finally {setBusy(false);}
  }
  return <section className="ops-card reset-panel"><h2>Reset žurke</h2>
    <p>Brisanje rezervacija, porudžbina, sesija, poziva i izveštaja. Pića, stanje inventara, meni, galerija i raspored stolova ostaju.</p>
    {!open ? <button onClick={()=>{setOpen(true);setMessage("");}}>Otvori reset žurke</button> :
      <div className="reset-confirm"><strong>Ovo trajno briše sve operativne podatke svih večeri.</strong>
        <label>Upišite RESET za potvrdu<input value={word} onChange={e=>setWord(e.target.value)} disabled={busy}/></label>
        <div className="ops-actions"><button disabled={busy || word!=="RESET"} onClick={reset}>{busy?"Resetovanje…":"Trajno resetuj"}</button>
          <button disabled={busy} onClick={()=>{setOpen(false);setWord("");setMessage("");}}>Otkaži</button></div></div>}
    {message && <p role="status">{message}</p>}
  </section>;
}
