import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import Monogram from "@/components/Monogram";
import PublicClubContent from "@/components/PublicClubContent";
import PublicMenu from "@/components/PublicMenu";
import "./public.css";

export default function Home() {
  return (
    <main className="sp-public">
      <PublicHeader />
      <div className="sp-container">
        <section className="sp-hero">
          <div className="sp-hero-copy">
            <p className="sp-eyebrow">Dobro došli</p>
            <h1>Secret <em>Party</em></h1>
            <p className="sp-description">Veče počinje ovde. Pogledajte našu kartu pića i pronađite svoje favorite.</p>
            <Link href="/meni" className="sp-primary">Pogledaj meni</Link>
          </div>
          <div className="sp-art" aria-hidden="true"><div className="sp-orbit orbit-one"/><div className="sp-orbit orbit-two"/><Monogram className="sp-art-letter" /></div>
        </section>
        <PublicClubContent/><PublicMenu />
        <footer className="sp-footer">Secret Party · Karta pića</footer>
      </div>
    </main>
  );
}
