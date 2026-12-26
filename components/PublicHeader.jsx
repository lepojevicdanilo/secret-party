import Link from "next/link";

export default function PublicHeader() {
  return (
    <header className="sp-header">
      <Link href="/" className="sp-brand" aria-label="Secret Party početna">
        <span className="sp-mark" aria-hidden="true">S<span>✦</span></span>
        <span>SECRET <b>PARTY</b></span>
      </Link>
      <nav className="sp-nav" aria-label="Navigacija">
        <Link href="/meni">Meni</Link>
        <Link href="/login" className="sp-login">Prijava osoblja <span aria-hidden="true">↗</span></Link>
      </nav>
    </header>
  );
}
