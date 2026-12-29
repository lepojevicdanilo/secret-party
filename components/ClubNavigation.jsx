"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { auth } from "@/lib/firebase";
import ClubNotifications from "@/components/ClubNotifications";
import Monogram from "@/components/Monogram";
import DesignIcon from "@/components/DesignIcon";
const groups=[
  {label:"Rad kluba",links:[["/admin/organizer","Centar organizatora","pulse"],["/tables","Mapa stolova","table"],["/admin/waiter","Konobarski panel","user"],["/admin/reservations","Rezervacije","table"],["/admin","Porudžbine","glass"]]},
  {label:"Upravljanje",links:[["/admin/staff","Konobari i dozvole","user"],["/inventory","Inventar","glass"],["/admin/menu","Uredi meni","glass"],["/admin/manage","Sadržaj kluba","image"],["/admin/tv","TV prikaz","image"]]},
  {label:"Izveštaji",links:[["/admin/analytics","Analitika","pulse"],["/admin/archives","Arhive žurki","table"]]}
];
export default function ClubNavigation(){
  const path=usePathname(),router=useRouter(),[open,setOpen]=useState(false);
  useEffect(()=>{setOpen(false);},[path]);
  async function logout(){await signOut(auth);router.replace("/login");}
  return <header className={"club-header control-sidebar "+(open?"sidebar-open":"")}>
    <div className="sidebar-brand-row">
      <Link href="/" className="club-wordmark"><Monogram className="club-monogram"/><span>Secret Party <small>CONTROL</small></span></Link>
      <button className="sidebar-toggle" type="button" aria-expanded={open} aria-label="Navigacija administracije" onClick={()=>setOpen(!open)}><DesignIcon name="menu"/></button>
    </div>
    <div className="sidebar-body">
      <div className="sidebar-caption"><i/> Administracija</div>
      <nav className="sidebar-nav" aria-label="Klupske stranice">{groups.map(g=><section key={g.label}>
        <h2>{g.label}</h2>{g.links.map(([href,label,icon])=><Link key={href} href={href} aria-current={path===href?"page":undefined} onClick={()=>setOpen(false)}>
          <DesignIcon name={icon} size={19}/><span>{label}</span>{path===href && <i/>}
        </Link>)}
      </section>)}</nav>
      <div className="sidebar-tools"><ClubNotifications/><button type="button" className="sidebar-logout" onClick={logout}>Odjavi se <DesignIcon name="arrow" size={16}/></button></div>
    </div>
  </header>;
}
