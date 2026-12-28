"use client";
import Link from "next/link";
import { useState } from "react";
import { useCollection, localDay, activeOffer } from "@/lib/clubStudio";
import PartyWall from "@/components/PartyWall";
export default function PublicClubContent({ full = false }) {
  const [eventId,setEventId] = useState("");
  const { rows: events } = useCollection("clubEvents");
  const { rows: offers } = useCollection("clubOffers");
  const { rows: gallery } = useCollection("clubGallery");
  const upcoming = events.filter(e=>e.published && e.day>=localDay()).sort((a,b)=>a.day.localeCompare(b.day));
  const highlights = offers.filter(o=>activeOffer(o));
  const photos = gallery.filter(g=>g.published).sort((a,b)=>b.createdAt-a.createdAt);
  return <div className="public-club-content">
    {highlights.length > 0 && <section className="studio-panel"><p className="sp-eyebrow">Uživo</p><h2>Istaknute ponude</h2><div className="studio-list">{highlights.map(o=><article key={o.id}><h3>{o.title}</h3><p>{o.description}</p></article>)}</div></section>}
    {(full || upcoming.length > 0) && <section className="studio-panel"><p className="sp-eyebrow">Kalendar</p><h2>Naredni događaji</h2>
      {full && <label className="studio-event-filter">Žurka<select value={eventId} onChange={e=>setEventId(e.target.value)}><option value="">Sve žurke</option>{upcoming.map(e=><option key={e.id} value={e.id}>{e.title}</option>)}</select></label>}
      <div className="studio-list">{(full ? upcoming.filter(e=>!eventId || e.id===eventId) : upcoming.slice(0,3)).map(e=><article key={e.id}><p>{e.day} · {e.time}</p><h3>{e.title}</h3><p>{e.description}</p><Link href={"/rezervacije?event="+encodeURIComponent(e.id)}>Rezerviši sto</Link></article>)}</div>
      {!upcoming.length && <p>Trenutno nema najavljenih događaja.</p>}
      {!full && <Link href="/dogadjaji">Pogledaj kalendar</Link>}</section>}
    {photos.length > 0 && <section className="studio-panel"><p className="sp-eyebrow">Atmosfera</p><h2>Galerija žurki</h2>
      <div className="studio-gallery">{(full ? photos : photos.slice(0,3)).map(g=><figure key={g.id}><img src={g.image} alt={g.title}/><figcaption>{g.title} · {g.day}</figcaption></figure>)}</div></section>}
    {full && <PartyWall/>}
  </div>;
}
