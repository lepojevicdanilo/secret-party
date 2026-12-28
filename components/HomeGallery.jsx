"use client";
import Link from "next/link";
import useGallery from "@/lib/useGallery";
export default function HomeGallery() {
  const {photos}=useGallery({size:4});
  return <section className="home-gallery"><div className="showcase-section-head"><div><p className="sp-eyebrow">Iza scene</p><h2>Galerija žurki</h2></div>
    <Link href="/galerija" className="showcase-link">Cela galerija →</Link></div>
    {photos.length>0 && <div className="home-gallery-grid">{photos.map(p=><Link href="/galerija" key={p.id}>
      <img src={p.thumbnail || p.image} alt={p.title || "Secret Party"} loading="lazy"/><span>{p.title || "Secret Party"}</span></Link>)}</div>}
  </section>;
}
