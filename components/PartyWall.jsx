"use client";
import { useState } from "react";
import { addDoc, collection } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useCollection } from "@/lib/clubStudio";
export default function PartyWall() {
  const { rows } = useCollection("partyWall");
  const [song,setSong] = useState("");
  const [artist,setArtist] = useState("");
  const [message,setMessage] = useState("");
  async function send(e) {
    e.preventDefault();
    if (!song.trim()) return;
    try { await addDoc(collection(db,"partyWall"),{song:song.trim(),artist:artist.trim(),status:"Novo",createdAt:Date.now()});
      setSong("");setArtist("");setMessage("Želja je poslata DJ-u na pregled."); }
    catch { setMessage("Želja nije poslata. Pokušajte ponovo."); }
  }
  const approved = rows.filter(r => r.status === "Odobreno").sort((a,b)=>b.createdAt-a.createdAt).slice(0,20);
  return <section className="studio-panel"><p className="sp-eyebrow">Za DJ-a</p><h2>Secret Party Wall</h2>
    <form className="studio-form" onSubmit={send}><label>Naziv pesme<input required maxLength={100} value={song} onChange={e=>setSong(e.target.value)}/></label>
      <label>Izvođač<input maxLength={100} value={artist} onChange={e=>setArtist(e.target.value)}/></label><button>Pošalji želju</button></form>
    {message && <p role="status">{message}</p>}
    <div className="studio-list">{approved.map(r=><p key={r.id}>{r.song}{r.artist ? " · "+r.artist : ""}</p>)}</div>
  </section>;
}
