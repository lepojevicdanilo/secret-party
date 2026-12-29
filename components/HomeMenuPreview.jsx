"use client";
import Link from "next/link";
import { useCollection } from "@/lib/clubStudio";
import { formatDin } from "@/lib/orderTotal";
import DesignIcon from "@/components/DesignIcon";
export default function HomeMenuPreview() {
  const {rows,loading,error}=useCollection("menu");
  const items=[...rows].filter(x=>x.name && !/specijal/i.test(x.category||"")).sort((a,b)=>String(a.name).localeCompare(String(b.name),"sr")).slice(0,6);
  return <section className="home-menu-preview">
    <div className="night-section-title"><div><p className="sp-eyebrow">Karta pića</p><h2>Iz ponude</h2></div><Link className="night-text-link" href="/meni">Ceo meni <DesignIcon name="diagonal" size={16}/></Link></div>
    {!loading && !error && items.length>0 && <div className="preview-menu-grid">{items.map(item=><Link key={item.id} href="/meni"><span>{item.category || "Piće"}</span><strong>{item.name}</strong><b>{formatDin(item.price)}</b></Link>)}</div>}
    {(loading || error || !items.length) && <Link className="night-text-link" href="/meni">Otvori kartu pića <DesignIcon name="arrow" size={16}/></Link>}
  </section>;
}
