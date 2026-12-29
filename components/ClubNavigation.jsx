import Link from "next/link";
import ClubNotifications from "@/components/ClubNotifications";
import Monogram from "@/components/Monogram";
const pages = [
  ["/admin/organizer", "Organizator"], ["/admin/reservations", "Rezervacije"], ["/admin/manage", "Sadržaj"], ["/admin", "Club Control"], ["/tables", "Stolovi"], ["/admin/waiter", "Konobar"],
  ["/admin/staff", "Konobari"], ["/admin/tv", "TV"], ["/admin/archives", "Arhive"], ["/admin/analytics", "Analitika"],
  ["/inventory", "Inventar"], ["/admin/menu", "Uredi meni"], ["/meni", "Javni meni"]
];
export default function ClubNavigation() {
  return <header className="club-header"><div className="club-header-inner">
    <Link href="/" className="club-wordmark"><Monogram className="club-monogram" /><span>Secret Party</span></Link>
    <nav className="club-nav" aria-label="Klupske stranice">{pages.map(([href,label]) => <Link key={href} href={href}>{label}</Link>)}</nav><ClubNotifications/>
  </div></header>;
}
