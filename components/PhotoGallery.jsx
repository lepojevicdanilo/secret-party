"use client";
import { useEffect, useMemo, useState } from "react";
import { useCollection } from "@/lib/clubStudio";
import useGallery from "@/lib/useGallery";

function downloadName(photo) {
  const ext = photo.image?.startsWith("data:image/jpeg") ? "jpg" : photo.image?.startsWith("data:image/png") ? "png" : "webp";
  return (photo.caption || photo.title || "secret-party").replace(/[^a-zA-Z0-9čćžšđČĆŽŠĐ_-]+/g,"-") + "." + ext;
}
export default function PhotoGallery({ admin = false, gallery, album = "", onAlbumChange }) {
  const [publicAlbum,setPublicAlbum]=useState("");
  const chosen=admin ? album : publicAlbum;
  const publicGallery=useGallery({enabled:!admin,album:publicAlbum});
  const {photos,loading,more,error,loadMore}=admin ? gallery : publicGallery;
  const {rows:events}=useCollection("clubEvents");
  const [known,setKnown]=useState([]);
  const [selected,setSelected]=useState(null);
  const [marked,setMarked]=useState([]);
  const photo=selected===null ? null : photos[selected];
  useEffect(()=>{
    const names=photos.map(p=>p.title).filter(Boolean);
    setKnown(old=>[...new Set([...old,...names])]);
  },[photos]);
  useEffect(()=>{setSelected(null);setMarked([]);},[chosen]);
  const albums=useMemo(()=>[...new Set([
    ...events.filter(e=>admin || e.published).map(e=>e.title),...known
  ].filter(Boolean))].sort((a,b)=>a.localeCompare(b,"sr")),[events,known,admin]);
  useEffect(()=>{
    if(selected===null) return;
    function key(e) {
      if(e.key==="Escape") setSelected(null);
      if(e.key==="ArrowRight") setSelected(i=>Math.min(photos.length-1,i+1));
      if(e.key==="ArrowLeft") setSelected(i=>Math.max(0,i-1));
    }
    window.addEventListener("keydown",key);return()=>window.removeEventListener("keydown",key);
  },[selected,photos.length]);
  function mark(id) { setMarked(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]); }
  function remove(ids) {
    setMarked(old=>old.filter(id=>!ids.includes(id)));
    if(selected!==null) setSelected(null);
    gallery.remove(ids);
  }
  return <div className="photo-gallery">
    <div className="album-toolbar"><label>Žurka<select value={chosen} onChange={e=>admin?onAlbumChange(e.target.value):setPublicAlbum(e.target.value)}>
      <option value="">Sve žurke</option>{albums.map(name=><option key={name} value={name}>{name}</option>)}
    </select></label>
      {admin && <div className="album-actions">
        <button onClick={()=>setMarked(photos.map(p=>p.id))} disabled={!photos.length}>Označi učitane</button>
        <select aria-label="Premesti označene u žurku" value="" disabled={!marked.length} onChange={e=>{gallery.moveMany(marked,e.target.value);setMarked([]);}}><option value="">Premesti označene</option>{albums.map(a=><option key={a} value={a}>{a}</option>)}</select>
        <button onClick={()=>remove(marked)} disabled={!marked.length} className="delete-action">Obriši označene ({marked.length})</button>
      </div>}
    </div>
    <div className="photo-grid">{photos.map((p,i)=><article className="photo-card" key={p.id}>
      <button type="button" className="photo-open" onClick={()=>setSelected(i)} aria-label={"Otvori "+(p.title || "fotografiju")}>
        <img loading="lazy" src={p.thumbnail || p.image} alt={p.caption || p.title || "Secret Party"}/>
        <span>{p.title || "Secret Party"}</span>
      </button>
      {admin && <div className="photo-actions">
        <label className="photo-mark"><input type="checkbox" checked={marked.includes(p.id)} onChange={()=>mark(p.id)}/> Označi</label>
        <button className="photo-publish" onClick={()=>gallery.toggle(p)}>{p.published ? "Sakrij" : "Objavi"}</button>
        <button className="delete-action" onClick={()=>remove([p.id])}>Obriši</button>
        <select className="album-move" aria-label="Premesti fotografiju u žurku" value="" onChange={e=>gallery.move(p,e.target.value)}>
          <option value="">Premesti u žurku</option>{albums.filter(a=>a!==p.title).map(a=><option key={a} value={a}>{a}</option>)}
        </select>
      </div>}
    </article>)}</div>
    {error && <p role="alert">Galerija nije učitana. {error}</p>}
    {!loading && !photos.length && !error && <p className="board-hint">Nema fotografija za izabranu žurku.</p>}
    {more && <button className="gallery-more" disabled={loading} onClick={loadMore}>{loading?"Učitavanje…":"Učitaj još"}</button>}
    {loading && !photos.length && <p role="status">Učitavanje fotografija…</p>}
    {photo && <div className="photo-lightbox" role="dialog" aria-modal="true" aria-label="Pregled fotografije" onClick={()=>setSelected(null)}>
      <div className="lightbox-inner" onClick={e=>e.stopPropagation()}>
        <div className="lightbox-tools"><strong>{photo.title || "Secret Party"}</strong><div>
          <a href={photo.image} download={downloadName(photo)}>Preuzmi</a>
          <button autoFocus onClick={()=>setSelected(null)}>Zatvori</button></div></div>
        <img src={photo.image} alt={photo.caption || photo.title || "Secret Party"}/>
        <div className="lightbox-nav"><button disabled={selected===0} onClick={()=>setSelected(i=>i-1)}>Prethodna</button>
          <span>{selected+1} / {photos.length}</span><button disabled={selected===photos.length-1} onClick={()=>setSelected(i=>i+1)}>Sledeća</button></div>
      </div>
    </div>}
  </div>;
}
