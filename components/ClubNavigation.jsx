"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import ClubNotifications from "@/components/ClubNotifications";
import Monogram from "@/components/Monogram";
import DesignIcon from "@/components/DesignIcon";
const groups=[
  {label:"Rad kluba",links:[["/admin/organizer","Centar organizatora"],["/tables","Mapa stolova"],["/admin/waiter","Konobarski panel"],["/admin/reservations","Rezervacije"],["/admin","Porudžbine"]]},
  {label:"Upravljanje",links:[["/admin/staff","Konobari i dozvole"],["/inventory","Inventar"],["/admin/menu","Uredi meni"],["/admin/manage","Sadržaj kluba"],["/admin/tv","TV prikaz"]]},
  {label:"Izveštaji",links:[["/admin/analytics","Analitika"],["/admin/archives","Arhive žurki"]]}
];
export default function ClubNavigation() {
  const path=usePathname(), nav=useRef(null);
  useEffect(()=>{nav.current?.querySelectorAll("details[open]").forEach(el=>el.removeAttribute("open"));},[path]);
  useEffect(()=>{
    function close(e){if(e.type==="keydown" && e.key!=="Escape")return;
      nav.current?.querySelectorAll("details[open]").forEach(el=>{if(e.type==="keydown" || !el.contains(e.target))el.removeAttribute("open");});}
    document.addEventListener("click",close);document.addEventListener("keydown",close);
    return()=>{document.removeEventListener("click",close);document.removeEventListener("keydown",close);};
  },[]);
  return <header className="club-header"><div className="club-header-inner">
    <Link href="/" className="club-wordmark"><Monogram className="club-monogram"/><span>Secret Party <small>CONTROL</small></span></Link>
    <nav className="club-nav" ref={nav} aria-label="Klupske stranice">{groups.map(g=><details key={g.label} className="club-nav-group">
      <summary data-active={g.links.some(([href])=>href===path)}>{g.label}<DesignIcon name="down" size={15}/></summary>
      <div>{g.links.map(([href,label])=><Link key={href} href={href} aria-current={path===href?"page":undefined}>{label}</Link>)}</div>
    </details>)}</nav>
    <ClubNotifications/>
  </div></header>;
}
