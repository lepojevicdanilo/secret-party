import Link from "next/link";

const pages = [
  ["/admin", "Club Control", "Narudžbe i priprema"],
  ["/tables", "Stolovi", "Rezervacije i stolovi"],
  ["/admin/analytics", "Analitika", "Pregled potrošnje"],
  ["/inventory", "Inventar", "Zalihe i artikli"],
  ["/admin/menu", "Uredi meni", "Pića i cijene"],
  ["/meni", "Javni meni", "Pregled za goste"]
];

export default function ClubNavigation() {
  return (
    <nav aria-label="Klupske stranice" className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-3 lg:grid-cols-6">
      {pages.map(([href, label, detail]) => (
        <Link key={href} href={href} className="rounded-xl border border-white/10 bg-zinc-900 p-3 transition hover:border-purple-400 hover:bg-zinc-800 focus-visible:outline-2 focus-visible:outline-purple-400">
          <span className="block font-semibold text-white">{label}</span>
          <span className="mt-1 block text-xs text-zinc-400">{detail}</span>
        </Link>
      ))}
    </nav>
  );
}
