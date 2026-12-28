import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import StageArtwork from "@/components/StageArtwork";
import HomeGallery from "@/components/HomeGallery";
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
            <div className="hero-actions"><Link href="/meni" className="sp-primary">Pogledaj meni</Link><Link href="/dogadjaji" className="hero-secondary">Istraži žurke →</Link></div>
          </div>
          <StageArtwork/>
        </section>
        <PublicClubContent/><HomeGallery/><PublicMenu />
        <footer className="sp-footer">Secret Party · Karta pića</footer>
      </div>
    </main>
  );
}
