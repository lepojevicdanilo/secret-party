import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import PublicMenu from "@/components/PublicMenu";
import "./public.css";

export default function Home() {
  return (
    <main className="sp-public">
      <PublicHeader />
      <div className="sp-container">
        <section className="sp-hero">
          <div className="sp-hero-copy">
            <p className="sp-eyebrow"><span className="sp-dot" /> Dobro došli</p>
            <h1>Secret <em>Party</em></h1>
            <p className="sp-description">Večer počinje ovdje. Pogledajte našu kartu pića i pronađite svoje favorite.</p>
            <Link href="/meni" className="sp-primary">Pogledaj meni <span aria-hidden="true">↗</span></Link>
          </div>
          <div className="sp-art" aria-hidden="true"><div className="sp-orbit orbit-one"/><div className="sp-orbit orbit-two"/><div className="sp-art-letter">S</div><span className="sp-star">✦</span></div>
        </section>
        <PublicMenu />
        <footer className="sp-footer">Secret Party <span>·</span> Karta pića</footer>
      </div>
    </main>
  );
}
