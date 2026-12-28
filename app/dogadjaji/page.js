import PublicHeader from "@/components/PublicHeader";
import PublicClubContent from "@/components/PublicClubContent";
import "../public.css";
export default function Page() { return <main className="sp-public"><PublicHeader/><div className="sp-container sp-menu-page"><PublicClubContent full/></div></main>; }
