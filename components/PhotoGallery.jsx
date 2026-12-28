"use client";
import { useEffect, useState } from "react";
import DeleteAction from "@/components/DeleteAction";
import useGallery from "@/lib/useGallery";

function downloadName(photo) {
  const ext = photo.image?.startsWith("data:image/jpeg") ? "jpg" : photo.image?.startsWith("data:image/png") ? "png" : "webp";
  return (photo.title || "secret-party").replace(/[^a-zA-Z0-9čćžšđČĆŽŠĐ_-]+/g,"-") + "." + ext;
}
export default function PhotoGallery({ admin = false, gallery }) {
  const publicGallery = useGallery({ enabled: !admin });
  const {photos,loading,more,error,loadMore} = admin ? gallery : publicGallery;
  const [selected,setSelected] = useState(null);
  const photo = selected === null ? null : photos[selected];
  useEffect(()=>{
    if (selected === null) return;
    function key(e) {
      if (e.key === "Escape") setSelected(null);
      if (e.key === "ArrowRight") setSelected(i=>Math.min(photos.length-1,i+1));
      if (e.key === "ArrowLeft") setSelected(i=>Math.max(0,i-1));
    }
    window.addEventListener("keydown",key);
    return ()=>window.removeEventListener("keydown",key);
  },[selected,photos.length]);
  return <div className="photo-gallery">
    <div className="photo-grid">{photos.map((p,i)=><article className="photo-card" key={p.id}>
      <button type="button" className="photo-open" onClick={()=>setSelected(i)} aria-label={"Otvori "+(p.title || "fotografiju")}>
        <img loading="lazy" src={p.thumbnail || p.image} alt={p.title || "Secret Party"}/>
        <span>{p.title || "Secret Party"}</span>
      </button>
      {admin && <div className="photo-actions"><button className="photo-publish" onClick={()=>gallery.toggle(p)}>{p.published ? "Sakrij" : "Objavi"}</button><DeleteAction name="fotografiju" onDelete={()=>gallery.remove(p)}/></div>}
    </article>)}</div>
    {error && <p role="alert">Galerija nije učitana. {error}</p>}
    {!loading && !photos.length && !error && <p className="board-hint">Još nema fotografija za prikaz.</p>}
    {more && <button className="gallery-more" disabled={loading} onClick={loadMore}>{loading?"Učitavanje…":"Učitaj još"}</button>}
    {loading && !photos.length && <p role="status">Učitavanje fotografija…</p>}
    {photo && <div className="photo-lightbox" role="dialog" aria-modal="true" aria-label="Pregled fotografije" onClick={()=>setSelected(null)}>
      <div className="lightbox-inner" onClick={e=>e.stopPropagation()}>
        <div className="lightbox-tools"><strong>{photo.title || "Secret Party"}</strong><div>
          <a href={photo.image} download={downloadName(photo)}>Preuzmi</a>
          <button autoFocus onClick={()=>setSelected(null)}>Zatvori</button></div></div>
        <img src={photo.image} alt={photo.title || "Secret Party"}/>
        <div className="lightbox-nav"><button disabled={selected===0} onClick={()=>setSelected(i=>i-1)}>Prethodna</button>
          <span>{selected+1} / {photos.length}</span><button disabled={selected===photos.length-1} onClick={()=>setSelected(i=>i+1)}>Sledeća</button></div>
      </div>
    </div>}
  </div>;
}
