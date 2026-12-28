"use client";
import { useState } from "react";
import { addDoc, collection, doc, updateDoc, setDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import DeleteAction from "@/components/DeleteAction";
import DatePicker from "@/components/DatePicker";
import GalleryManager from "@/components/GalleryManager";
import TimeSelect from "@/components/TimeSelect";
import { useCollection, themes, localDay } from "@/lib/clubStudio";

async function photoData(file) {
  if (!file || !file.type.startsWith("image/")) throw Error("Izaberite sliku.");
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1200 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale); canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height); bitmap.close();
  const data = canvas.toDataURL("image/webp", .72);
  if (data.length > 850000) throw Error("Slika je prevelika. Izaberite manju sliku.");
  return data;
}
export default function StudioManager() {
  const [tab, setTab] = useState("Događaji");
  const { rows: events } = useCollection("clubEvents");
  const { rows: offers } = useCollection("clubOffers");
  const gallery = [];
  const { rows: wall } = useCollection("partyWall");
  const { rows: settings } = useCollection("clubSettings");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [day, setDay] = useState("");
  const [time, setTime] = useState("");
  const [endDay, setEndDay] = useState("");
  const [endTime, setEndTime] = useState("");
  const [file, setFile] = useState(null);
  const [fileKey, setFileKey] = useState(0);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  async function save(e) {
    e.preventDefault();
    if (tab==="Događaji" && (!day || !time)) {setMessage("Izaberite datum i vreme događaja.");return;}
    setBusy(true); setMessage("");
    try {
      if (tab === "Događaji") await addDoc(collection(db,"clubEvents"), { title:title.trim(), description, day, time, published:true, createdAt:Date.now() });
      if (tab === "Ponude") {
        const startsAt = day && time ? new Date(day+"T"+time).getTime() : null;
        const endsAt = endDay && endTime ? new Date(endDay+"T"+endTime).getTime() : null;
        if ((endDay && !endTime) || (!endDay && endTime)) throw Error("Unesite datum i vreme kraja ponude.");
        if (startsAt && endsAt && endsAt <= startsAt) throw Error("Kraj mora biti posle početka.");
        await addDoc(collection(db,"clubOffers"), { title:title.trim(), description, startsAt, endsAt, active:true, createdAt:Date.now() });
      }
      if (tab === "Galerija") {
        const image = await photoData(file);
        await addDoc(collection(db,"clubGallery"), { title:title.trim(), image, day:day || localDay(), published:true, createdAt:Date.now() });
      }
      setTitle(""); setDescription(""); setDay(""); setTime(""); setEndDay(""); setEndTime(""); setFile(null); setFileKey(k => k+1);
      setMessage("Sačuvano i objavljeno.");
    } catch (err) { setMessage(err.message === "Kraj mora biti posle početka." || err.message === "Unesite datum i vreme kraja ponude." || err.message?.includes("slik") ? err.message : "Čuvanje nije uspelo. " + (err.code ? "Kod greške: " + err.code : "Pokušajte ponovo.")); }
    finally { setBusy(false); }
  }
  async function update(name,id,data) {
    try { await updateDoc(doc(db,name,id),data); setMessage("Izmena je sačuvana."); } catch (err) { setMessage("Izmena nije sačuvana. " + (err.code || "")); }
  }
  async function theme(value) {
    try { await setDoc(doc(db,"clubSettings","public"),{ theme:value },{merge:true}); setMessage("Tema je promenjena."); }
    catch (err) { setMessage("Tema nije sačuvana. " + (err.code || "")); }
  }
  const rows = tab === "Događaji" ? events : tab === "Ponude" ? offers : tab === "Galerija" ? gallery : wall;
  return <section className="studio-panel">
    <div className="studio-tabs">{["Događaji","Ponude","Galerija","Party Wall","Tema"].map(t => <button key={t} aria-pressed={tab===t} onClick={() => {setTab(t);setMessage("");setTitle("");setDescription("");setDay("");setTime("");setEndDay(""); setEndTime("");}}>{t}</button>)}</div>
    {message && <p role="status">{message}</p>}
    {tab === "Galerija" && <GalleryManager/>}
    {tab === "Tema" ? <div className="studio-form"><h2>Ambijent sajta</h2>{Object.entries(themes).map(([key,label]) =>
      <button key={key} aria-pressed={(settings.find(s=>s.id==="public")?.theme || "violet")===key} onClick={() => theme(key)}>{label}</button>)}</div> : <>
      {tab !== "Party Wall" && tab !== "Galerija" && <form className="studio-form" onSubmit={save}>
        <h2>{tab === "Događaji" ? "Novi događaj" : tab === "Ponude" ? "Nova istaknuta ponuda" : "Dodaj fotografiju"}</h2>
        <label>Naslov<input required maxLength={100} value={title} onChange={e=>setTitle(e.target.value)}/></label>
        {tab !== "Galerija" && <label>Opis<textarea maxLength={600} value={description} onChange={e=>setDescription(e.target.value)}/></label>}
        <div className="studio-fields"><DatePicker label={tab === "Ponude" ? "Početni datum (opciono)" : "Datum događaja"} value={day} onChange={setDay} clearable={tab!=="Događaji"}/>
        {tab !== "Galerija" && <TimeSelect required={tab==="Događaji" || Boolean(day)} value={time} onChange={setTime}/>}</div>
        {tab === "Ponude" && <><DatePicker label="Datum kraja ponude (opciono)" value={endDay} onChange={setEndDay}/><TimeSelect label="Vreme kraja ponude" value={endTime} onChange={setEndTime}/></>}
        {tab === "Galerija" && <label>Fotografija<input key={fileKey} required type="file" accept="image/*" onChange={e=>setFile(e.target.files?.[0])}/></label>}
        <button disabled={busy}>Objavi</button>
      </form>}
      {tab !== "Galerija" && <div className="ops-cards">{[...rows].sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)).map(r=><article className="ops-card" key={r.id}>
        {tab === "Galerija" && <img className="studio-thumb" src={r.image} alt={r.title}/>}
        <h3>{r.title || r.song}</h3><p>{r.day || r.description || r.artist || ""}</p>
        {tab === "Party Wall" ? <div className="ops-actions"><button onClick={()=>update("partyWall",r.id,{status:"Odobreno"})}>Odobri</button><button onClick={()=>update("partyWall",r.id,{status:"Sakriveno"})}>Sakrij</button><p>{r.status}</p></div>
          : <button onClick={()=>update(tab==="Događaji"?"clubEvents":tab==="Ponude"?"clubOffers":"clubGallery",r.id,tab==="Ponude"?{active:!r.active}:{published:!r.published})}>
            {(tab==="Ponude"?r.active:r.published)?"Isključi":"Objavi ponovo"}</button>}
        <DeleteAction name={r.title || r.song || "stavku"} onDelete={async()=>{try{await deleteDoc(doc(db,tab==="Događaji"?"clubEvents":tab==="Ponude"?"clubOffers":"partyWall",r.id));setMessage("Stavka je obrisana.");}catch(err){setMessage("Brisanje nije uspelo. "+(err.code || ""));}}}/>
      </article>)}</div>}
    </>}
  </section>;
}
