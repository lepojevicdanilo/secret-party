"use client";
import PublicHeader from "@/components/PublicHeader";
import ReservationForm from "@/components/ReservationForm";
import { useCollection, localDay } from "@/lib/clubStudio";
import "../public.css";
export default function ReservationsPage() {
  const { rows, error, errorCode, loading } = useCollection("clubEvents");
  const events = rows.filter(e => e.published && e.day >= localDay()).sort((a,b) => a.day.localeCompare(b.day));
  return <main className="sp-public"><PublicHeader/><div className="studio-public">
    <p className="sp-eyebrow">Secret Party</p><h1>Rezerviši sto</h1>
    <p>Pošalji zahtev za rezervaciju. Potvrda stiže nakon dogovora sa klubom.</p>
    {loading ? <p role="status">Učitavanje žurki…</p> : error ? <p role="alert">Žurke nisu učitane. {errorCode && "Kod greške: " + errorCode}</p> : <ReservationForm events={events}/>}
  </div></main>;
}
