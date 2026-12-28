"use client";
import { useEffect, useState } from "react";
import { useCollection, activeOffer } from "@/lib/clubStudio";
export default function OfferBanner() {
  const {rows} = useCollection("clubOffers");
  const [now,setNow] = useState(null);
  useEffect(()=>{const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,30000);return()=>clearInterval(timer);},[]);
  const offers = rows.filter(o=>activeOffer(o,now || Date.now()));
  if (!offers.length) return null;
  return <aside className="offer-banner" aria-label="Aktuelne ponude">
    <div><p className="board-eyebrow">Secret Party</p><h2>Aktuelne ponude</h2></div>
    <div className="offer-banner-list">{offers.map(o=><article key={o.id}><strong>{o.title}</strong>{o.description && <p>{o.description}</p>}</article>)}</div>
  </aside>;
}
