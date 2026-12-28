"use client";
import Link from "next/link";
import { useCollection, localDay } from "@/lib/clubStudio";
export default function PublicClubContent() {
  const {rows:events}=useCollection("clubEvents");
  const upcoming=events.filter(e=>e.published && e.day>=localDay()).sort((a,b)=>(a.day+a.time).localeCompare(b.day+b.time));
  return <div className="home-club-links">
    {upcoming.length>0 && <section><p className="sp-eyebrow">Program</p><h2>Naredne žurke</h2>
      <div className="home-event-list">{upcoming.slice(0,3).map(e=><Link key={e.id} href={"/rezervacije?event="+encodeURIComponent(e.id)}>
        <span>{e.day} · {e.time}</span><strong>{e.title}</strong><small>Rezerviši sto →</small></Link>)}</div>
      <Link className="showcase-link" href="/dogadjaji">Svi događaji</Link></section>}
    <section className="showcase-secondary"><Link href="/galerija">Galerija žurki</Link><Link href="/dogadjaji">Događaji i Party Wall</Link></section>
  </div>;
}
