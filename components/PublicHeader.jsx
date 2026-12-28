import Link from "next/link";
import Monogram from "@/components/Monogram";

export default function PublicHeader() {
  return (
    <header className="sp-header">
      <Link href="/" className="sp-brand" aria-label="Secret Party početna">
        <Monogram className="sp-mark" />
        <span>SECRET <b>PARTY</b></span>

      </Link>
      <nav className="sp-nav" aria-label="Navigacija">
        <Link href="/meni">Meni</Link>
        <Link href="/dogadjaji">Događaji</Link>
        <Link href="/galerija">Galerija</Link>
        <Link href="/rezervacije">Rezervacije</Link>
        <Link href="/login" className="sp-login">Prijava osoblja</Link>
      </nav>
    </header>
  );
}
