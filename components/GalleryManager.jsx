"use client";
import { useState } from "react";
import { addDoc, collection, doc, updateDoc, deleteDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { localDay } from "@/lib/clubStudio";
import useGallery from "@/lib/useGallery";
import DatePicker from "@/components/DatePicker";
import PhotoGallery from "@/components/PhotoGallery";

async function prepare(file) {
  if (!file.type.startsWith("image/")) throw Error("Izaberite sliku.");
  const bitmap = await createImageBitmap(file);
  function render(max,quality) {
    const scale = Math.min(1,max/Math.max(bitmap.width,bitmap.height));
    const canvas=document.createElement("canvas");
    canvas.width=Math.max(1,Math.round(bitmap.width*scale)); canvas.height=Math.max(1,Math.round(bitmap.height*scale));
    canvas.getContext("2d").drawImage(bitmap,0,0,canvas.width,canvas.height);
    return canvas.toDataURL("image/webp",quality);
  }
  try {
    let image=render(1600,.8);
    if (image.length>720000) image=render(1300,.68);
    if (image.length>720000) image=render(1000,.6);
    const thumbnail=render(360,.7);
    if (image.length+thumbnail.length>900000) throw Error("Slika je prevelika.");
    return {image,thumbnail};
  } finally { bitmap.close(); }
}
export default function GalleryManager() {
  const gallery=useGallery({publishedOnly:false});
  const [files,setFiles]=useState([]);
  const [title,setTitle]=useState("");
  const [day,setDay]=useState("");
  const [busy,setBusy]=useState(false);
  const [progress,setProgress]=useState("");
  const [key,setKey]=useState(0);
  async function upload(e) {
    e.preventDefault(); if (busy || !files.length) return;
    setBusy(true);
    const failed=[]; let done=0;
    for (let i=0;i<files.length;i++) {
      setProgress("Otpremanje "+(i+1)+" / "+files.length);
      try {
        const file=files[i], images=await prepare(file);
        await addDoc(collection(db,"clubGallery"),{...images,title:title.trim() || file.name.replace(/\.[^.]+$/,""),
          day:day || localDay(),published:true,createdAt:Date.now()});
        done++;
      } catch { failed.push(files[i]); }
    }
    setFiles(failed); setKey(k=>k+1); setBusy(false);
    setProgress("Objavljeno "+done+" fotografija."+(failed.length?" Neuspešno: "+failed.length+". Pokušajte ponovo.":""));
    gallery.refresh();
  }
  async function toggle(p) {
    try { await updateDoc(doc(db,"clubGallery",p.id),{published:!p.published}); gallery.refresh(); }
    catch (err) {setProgress("Izmena nije sačuvana. "+(err.code || ""));}
  }
  async function remove(p) {
    try { await deleteDoc(doc(db,"clubGallery",p.id)); gallery.refresh(); setProgress("Fotografija je trajno obrisana."); }
    catch(err) { setProgress("Brisanje nije uspelo. "+(err.code || "")); }
  }
  return <section><form className="studio-form" onSubmit={upload}><h2>Grupni unos fotografija</h2>
    <label>Naslov albuma (opciono)<input value={title} maxLength={100} onChange={e=>setTitle(e.target.value)}/></label>
    <DatePicker label="Datum fotografija (opciono)" value={day} onChange={setDay}/>
    <label>Fotografije<input key={key} type="file" accept="image/*" multiple disabled={busy} onChange={e=>setFiles(Array.from(e.target.files || []))}/></label>
    <p>{files.length} izabranih fotografija</p><button disabled={busy || !files.length}>Objavi fotografije</button>
    {progress && <p role="status">{progress}</p>}
  </form><PhotoGallery admin gallery={{...gallery,toggle,remove}}/></section>;
}
