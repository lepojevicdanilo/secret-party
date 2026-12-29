import Link from "next/link";
import PublicHeader from "@/components/PublicHeader";
import DesignIcon from "@/components/DesignIcon";
import NightScene from "@/components/NightScene";
import ScrollMotion from "@/components/ScrollMotion";
import HomeGallery from "@/components/HomeGallery";
import PublicClubContent from "@/components/PublicClubContent";
import HomeMenuPreview from "@/components/HomeMenuPreview";

const features=[
  {href:"/dogadjaji",number:"01",title:"Događaji",text:"Sledeće žurke i program kluba.",icon:"pulse",tone:"violet"},
  {href:"/galerija",number:"02",title:"Galerija",text:"Atmosfera kroz fotografije.",icon:"image",tone:"cyan"},
  {href:"/rezervacije",number:"03",title:"Rezervacije",text:"Rezerviši svoje mesto u klubu.",icon:"table",tone:"lime"}
];
export default function Home(){
  return <main className="sp-public sp-home">
    <PublicHeader/><ScrollMotion/>
    <section className="cinema-hero">
      <NightScene/>
      <div className="cinema-copy">
        <p className="cinema-kicker"><span/> SECRET PARTY <i/> JAGODINA</p>
        <h1><span>Veče</span><span>počinje</span><em>ovde.</em></h1>
        <p className="cinema-description">Uđi u Secret Party. Istraži program, kartu pića i rezerviši svoje mesto.</p>
        <div className="night-actions">
          <Link href="/rezervacije" className="cinema-primary">Rezerviši sto <DesignIcon name="diagonal" size={19}/></Link>
          <Link href="/meni" className="cinema-secondary"><DesignIcon name="glass" size={18}/> Karta pića</Link>
        </div>
      </div>
      <div className="cinema-bottom"><a href="#istrazi">Istraži klub <DesignIcon name="down" size={16}/></a><span>SECRET PARTY · JAGODINA</span></div>
    </section>
    <div className="club-marquee" aria-hidden="true"><div>{Array.from({length:8},(_,i)=><span key={i}>SECRET PARTY <b>✦</b> JAGODINA <b>✦</b></span>)}</div></div>
    <div className="sp-container home-content">
      <section className="night-explore" id="istrazi" data-reveal>
        <div className="night-section-title"><div><p className="sp-eyebrow">01 / Iskustvo</p><h2>Istraži klub</h2></div><span className="section-index">ODABERI STRANICU</span></div>
        <div className="night-feature-grid">{features.map(f=><Link href={f.href} key={f.href} className={"night-feature "+f.tone}>
          <div className="feature-top"><span>{f.number} / SP</span><DesignIcon name="diagonal" size={20}/></div>
          <div className="feature-symbol"><DesignIcon name={f.icon} size={47}/></div>
          <div><h3>{f.title}</h3><p>{f.text}</p></div>
        </Link>)}</div>
      </section>
      <div data-reveal><PublicClubContent/></div>
      <div data-reveal><HomeGallery/></div>
      <div data-reveal><HomeMenuPreview/></div>
      <footer className="night-footer"><span>SECRET PARTY</span><span>Jagodina · Veče počinje ovde.</span><Link href="/login">Prijava osoblja</Link></footer>
    </div>
  </main>;
}
