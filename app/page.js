import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-[#09090B] text-white flex items-center justify-center px-6">
      <section className="w-full max-w-3xl py-16">
        <p className="text-sm uppercase tracking-[0.3em] text-pink-400">Klupski sistem</p>
        <h1 className="mt-4 text-5xl sm:text-7xl font-black">SECRET PARTY</h1>
        <p className="mt-4 text-lg text-zinc-400">Rezervacije stolova, narudžbe i pregled potrošnje.</p>
        <nav className="mt-10 grid gap-4 sm:grid-cols-2" aria-label="Glavna navigacija">
          {[
            ["/tables", "Stolovi i rezervacije", "Pregled i upravljanje stolovima"],
            ["/admin", "Administracija", "Upravljanje narudžbama"],
            ["/admin/analytics", "Analitika", "Pregled potrošnje"],
            ["/login", "Prijava", "Pristup za osoblje"]
          ].map(([href, title, description]) => (
            <Link key={href} href={href} className="rounded-2xl border border-white/10 bg-white/5 p-6 hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-pink-400">
              <h2 className="text-xl font-bold">{title}</h2>
              <p className="mt-2 text-sm text-zinc-400">{description}</p>
            </Link>
          ))}
        </nav>
      </section>
    </main>
  );
}
