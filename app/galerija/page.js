import PublicHeader from "@/components/PublicHeader";
import PhotoGallery from "@/components/PhotoGallery";
import "../public.css";
export default function Page() {
  return <main className="sp-public"><PublicHeader/><div className="sp-container showcase-page">
    <header className="showcase-heading"><p className="sp-eyebrow">Secret Party · Atmosfera</p><h1>Galerija žurki</h1>
      <p>Trenuci iz kluba. Otvorite fotografiju za uvećan prikaz i preuzimanje.</p></header>
    <PhotoGallery/>
  </div></main>;
}
