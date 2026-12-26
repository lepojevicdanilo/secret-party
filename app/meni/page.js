import PublicHeader from "@/components/PublicHeader";
import PublicMenu from "@/components/PublicMenu";
import "../public.css";

export const metadata = { title: "Karta pića | Secret Party" };

export default function MenuPage() {
  return (
    <main className="sp-public">
      <PublicHeader />
      <div className="sp-container sp-menu-page">
        <PublicMenu />
        <footer className="sp-footer">Secret Party <span>·</span> Karta pića</footer>
      </div>
    </main>
  );
}
