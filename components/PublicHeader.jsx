import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

export default function PublicHeader() {
  return (
    <header className="sp-header">
      <Link href="/" className="sp-brand" aria-label="Secret Party početna">
        <BrandLogo className="public-brand-logo" />

      </Link>
      <nav className="sp-nav" aria-label="Navigacija">
        <Link href="/meni">Meni</Link>
        <Link href="/login" className="sp-login">Prijava osoblja</Link>
      </nav>
    </header>
  );
}
