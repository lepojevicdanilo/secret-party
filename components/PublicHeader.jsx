"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Monogram from "@/components/Monogram";
import DesignIcon from "@/components/DesignIcon";
const links = [["/meni","Meni"],["/dogadjaji","Događaji"],["/galerija","Galerija"],["/rezervacije","Rezervacije"]];
export default function PublicHeader() {
  const pathname=usePathname();
  const navLinks=links.map(([href,label])=><Link key={href} href={href} aria-current={pathname===href?"page":undefined}>{label}</Link>);
  return <header className="sp-header">
    <Link href="/" className="sp-brand" aria-label="Secret Party početna"><Monogram className="sp-mark"/><span>SECRET <b>PARTY</b></span></Link>
    <nav className="sp-nav" aria-label="Glavna navigacija">{navLinks}</nav>
    <Link href="/login" className="sp-login"><DesignIcon name="user" size={17}/> <span>Prijava osoblja</span></Link>
    <details className="sp-mobile-nav"><summary aria-label="Otvori navigaciju"><DesignIcon name="menu"/></summary><nav aria-label="Mobilna navigacija"><Link href="/">Početna</Link>{navLinks}<Link href="/login">Prijava osoblja</Link></nav></details>
  </header>;
}
