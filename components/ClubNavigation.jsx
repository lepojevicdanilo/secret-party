import Link from "next/link";
import BrandLogo from "@/components/BrandLogo";

const pages = [
  ["/admin", "Club Control"],
  ["/tables", "Stolovi"],
  ["/admin/analytics", "Analitika"],
  ["/inventory", "Inventar"],
  ["/admin/menu", "Uredi meni"],
  ["/meni", "Javni meni"]
];

export default function ClubNavigation() {
  return (
    <header className="club-header">
      <div className="club-header-inner">
        <Link href="/" className="club-wordmark"><BrandLogo className="staff-brand-logo" /></Link>
        <nav className="club-nav" aria-label="Klupske stranice">
          {pages.map(([href, label]) => <Link key={href} href={href}>{label}</Link>)}
        </nav>
      </div>
    </header>
  );
}
