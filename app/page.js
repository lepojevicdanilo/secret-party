import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import DesignIcon from "@/components/DesignIcon";
import HomeGallery from "@/components/HomeGallery";
import PublicClubContent from "@/components/PublicClubContent";
import HomeMenuPreview from "@/components/HomeMenuPreview";

const features = [
  {href:"/dogadjaji",number:"01",title:" Događaji",text:"Otkrij sledeću žurku.",icon:"pulse",tone:"violet"},
  {href:"/galerija",number:"02",title:"Galerija",text:"Pogledaj atmosferu iz kluba.",icon:"image",tone:"cyan"},
  {href:"/rezervacije",number:"03",title:"Rezervacije",text:"Pronađi svoje mesto.",icon:"table",tone:"lime"}
];
export default function Home() {
  return <main className="sp-public sp-home">
    <PublicHeader/>
    <div className="sp-container">
      <section className="night-hero">
        <div className="night-art" aria-hidden="true"/>
        <div className="night-copy">
          <p className="night-kicker"><span className="night-indicator"/> SECRET PARTY <i/> JAGODINA</p>
          <h1>Veče počinje<br/><em>ovde.</em></h1>
          <p className="night-description">Tvoj vodič kroz Secret Party. Istraži program, pogledaj kartu pića i rezerviši svoje mesto.</p>
          <div className="night-actions">
            <Link href="/meni" className="night-primary"><DesignIcon name="glass" size={19}/> Pogledaj meni <DesignIcon name="diagonal" size={17}/></Link>
            <Link href="/rezervacije" className="night-secondary">Rezerviši sto <DesignIcon name="arrow" size={18}/></Link>
          </div>
        </div>
        <div className="night-hero-foot"><span>SP / 001</span><a href="#istrazi">Istraži klub <DesignIcon name="down" size={15}/></a><span>NOĆNI KLUB</span></div>
      </section>
      <section className="night-explore" id="istrazi">
        <div className="night-section-title"><div><p className="sp-eyebrow">Otkrij Secret Party</p><h2>Istraži klub</h2></div><span className="section-index">01 — 03</span></div>
        <div className="night-feature-grid">{features.map(f=><Link href={f.href} key={f.href} className={"night-feature "+f.tone}>
          <div className="feature-top"><span>{f.number} / SP</span><DesignIcon name="diagonal" size={19}/></div>
          <div className="feature-symbol"><DesignIcon name={f.icon} size={47}/></div>
          <div><h3>{f.title.trim()}</h3><p>{f.text}</p></div>
        </Link>)}</div>
      </section>
      <PublicClubContent/><HomeGallery/><HomeMenuPreview/>
      <footer className="night-footer"><span>SECRET PARTY</span><span>Jagodina · Veče počinje ovde.</span><Link href="/login">Prijava osoblja</Link></footer>
    </div>
  </main>;
}
