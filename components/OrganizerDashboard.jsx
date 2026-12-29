"use client";
import { useEffect, useState } from "react";
import { addDoc, collection, doc, updateDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import Link from "next/link";
import DesignIcon from "@/components/DesignIcon";
import LiveActivityChart from "@/components/LiveActivityChart";
import { db } from "@/lib/firebase";
import { useCollection, nightSummary, showTime, dateTime, localDay } from "@/lib/clubStudio";
import { encodeNightReport, nightReportRows } from "@/lib/nightReport";
import { nightDate } from "@/lib/clubOperations";
import { useClubData } from "@/lib/useClubData";
import { useServiceRequests } from "@/components/ServiceQueue";
import ServiceQueue from "@/components/ServiceQueue";
import PartyReset from "@/components/PartyReset";
import VipProfiles from "@/components/VipProfiles";
import TableBoard from "@/components/TableBoard";
import { availableServings, stockThreshold } from "@/lib/stockUnits";
import { formatDin, orderTotal } from "@/lib/orderTotal";

const tableNumbers = Array.from({length:70},(_,i)=>i+1);
function Summary({ report }) {
  return <div className="studio-report">
    <div className="ops-cards">{[["Servirano",formatDin(report.total)],["Porudžbine",report.orders],["Servirane",report.served],["Na čekanju / u pripremi",report.pending]].map(([label,value])=><article className="ops-card" key={label}><p>{label}</p><strong>{value}</strong></article>)}</div>
    <p className="board-hint">Potvrđeni gosti prema rezervacijama · {report.bookedGuests || 0}</p>
    <div className="report-grid"><section className="ops-card"><h2>Najveća potrošnja</h2>{nightReportRows(report.topTables).map(([t,v])=><div className="report-line" key={t}><span>Sto {t}</span><b>{formatDin(v)}</b></div>)}</section>
      <section className="ops-card"><h2>Najtraženija pića</h2>{nightReportRows(report.topDrinks).map(([n,v])=><div className="report-line" key={n}><span>{n}</span><b>{v}</b></div>)}</section><section className="ops-card"><h2>Potrošnja po konobaru</h2>{nightReportRows(report.waiters).map(([n,v])=><div className="report-line" key={n}><span>{n}</span><b>{formatDin(v)}</b></div>)}</section></div>
  </div>;
}
export default function OrganizerDashboard() {
  const router = useRouter();
  const { orders, tables } = useClubData();
  const requests = useServiceRequests();
  const { rows: nights, error: nightsError, errorCode: nightsErrorCode, loading: nightsLoading } = useCollection("partyNights");
  const { rows: inventory } = useCollection("inventory");
  const { rows: reservations } = useCollection("reservations");
  const { rows: sessions } = useCollection("tableSessions");
  const active = nights.filter(n=>n.status==="Aktivno").sort((a,b)=>b.startedAt-a.startedAt)[0];
  const history = nights.filter(n=>n.status==="Završeno").sort((a,b)=>b.startedAt-a.startedAt);
  const [goal,setGoal] = useState("150000");
  const [now,setNow] = useState(null);
  const [message,setMessage] = useState("");
  const [busy,setBusy] = useState(false);
  useEffect(()=>{const tick=()=>setNow(Date.now());tick();const timer=setInterval(tick,15000);return()=>clearInterval(timer);},[]);
  function makeReport(start, end) {
    const result = nightSummary(orders,start,end);
    const day = nightDate(start) || localDay(new Date(start));
    result.bookedGuests = reservations.filter(r=>r.status==="Potvrđena" && nightDate(dateTime(r.day,r.time))===day).reduce((n,r)=>n+Number(r.guests||0),0);
    const byWaiter = {};
    for (const o of orders.filter(o=>o.status==="Servirano" && Number(o.time)>=start && Number(o.time)<=end)) {
      const waiter = sessions.find(s=>s.id===o.sessionId)?.waiter || "Nedodeljeno";
      byWaiter[waiter] = (byWaiter[waiter]||0) + orderTotal(o);
    }
    result.waiters = Object.entries(byWaiter).sort((a,b)=>b[1]-a[1]);
    return result;
  }
  const report = active ? makeReport(active.startedAt,now || active.startedAt) : null;
  const waiting = orders.filter(o=>o.status==="Čeka" && Number(o.time)>0 && now-Number(o.time)>=600000);
  const low = inventory.filter(i=>availableServings(i)!==null && availableServings(i)<=stockThreshold(i));
  const recent = orders.filter(o=>Number(o.time)>now-900000 && Number(o.time)<=now).length;
  const earlier = orders.filter(o=>Number(o.time)>now-1800000 && Number(o.time)<=now-900000).length;
  async function run(fn) { if(busy)return;setBusy(true);setMessage("");try{await fn();}catch(err){setMessage("Party Mode nije sačuvan. " + (err.code ? "Kod greške: " + err.code : "Pokušajte ponovo."));}finally{setBusy(false);} }
  async function start() {
    if (!Number.isFinite(Number(goal)) || Number(goal)<=0) {setMessage("Unesite pozitivan cilj.");return;}
    await addDoc(collection(db,"partyNights"),{status:"Aktivno",startedAt:Date.now(),goal:Number(goal)});
    setMessage("Party Mode je pokrenut.");
  }
  async function finish() {
    if (!window.confirm("Završiti veče i sačuvati izveštaj?")) return;
    const endedAt=Date.now();
    await updateDoc(doc(db,"partyNights",active.id),{status:"Završeno",endedAt,report:encodeNightReport(makeReport(active.startedAt,endedAt))});
    setMessage("Veče je završeno. Izveštaj je sačuvan.");
  }
  const progress = active && report ? Math.min(100,report.total/active.goal*100) : 0;
  return <main className="operations-page organizer-dashboard">
    <header className="dashboard-masthead">
      <div><p className="board-eyebrow">Secret Party · Club Control</p><h1>Centar organizatora</h1>
        <p>Pregled rada kluba, stolova i aktuelnih obaveštenja.</p></div>
      <span className="board-live"><i/> {active ? "Veče aktivno" : "Veče nije pokrenuto"}</span>
    </header>
    <div className="dashboard-metrics">
      {[[ "Čeka 10+ min",waiting.length,"pulse","violet"],["Otvoreni pozivi",requests.length,"user","cyan"],["Zalihe za dopunu",low.length,"glass","lime"]].map(([label,value,icon,tone])=>
        <article className={"dashboard-metric "+tone} key={label}><DesignIcon name={icon} size={23}/><span>{label}</span><strong>{value}</strong></article>)}
    </div>
    <LiveActivityChart orders={orders} now={now}/>
    <section className="ops-card party-mode"><p className="board-eyebrow">Party Mode</p><h2>{active?"Veče je aktivno":"Pokreni veče"}</h2>
      {active ? <><p>Početak · {showTime(active.startedAt)}</p><strong>{formatDin(report.total)} / {formatDin(active.goal)}</strong>
        <div className="goal-track"><i style={{width:progress+"%"}}/></div><p>{Math.round(progress)}% cilja</p>
        <div className="ops-actions"><button disabled={busy} onClick={()=>run(finish)}>Završi veče i sačuvaj izveštaj</button></div></>
      : <><label className="ops-select">Cilj prometa u dinarima<input type="number" min="1" value={goal} onChange={e=>setGoal(e.target.value)}/></label>
        <div className="ops-actions"><button disabled={busy || nightsLoading} onClick={()=>run(start)}>Pokreni Party Mode</button></div></>}
      {nightsError && <p role="alert">Pregled večeri nije učitan. {nightsErrorCode && "Kod greške: " + nightsErrorCode}</p>}
      {busy && <p role="status">Čuvanje večeri je u toku…</p>}
      {message && <p role="status">{message}</p>}
    </section>
    <section className="ops-card"><h2>Obaveštenja uživo</h2>
      <div className="studio-list">{requests.length>0 && <p>{requests.length} otvorenih poziva gostiju</p>}
        {waiting.length>0 && <p>{waiting.length} porudžbina čeka najmanje 10 minuta</p>}
        {low.length>0 && <p>{low.length} artikala je na pragu dopune</p>}
        {now && earlier>=4 && recent<=earlier/2 && <p>Broj porudžbina u poslednjih 15 minuta je opao.</p>}
        {!requests.length && !waiting.length && !low.length && <p>Nema trenutnih upozorenja.</p>}</div>
    </section>
    {report && <section><h2>Pregled aktivnog večera</h2><Summary report={report}/></section>}
    <div className="ops-actions"><Link href="/admin/reservations">Rezervacije</Link><Link href="/admin/manage">Sadržaj i tema</Link><Link href="/admin/waiter">Konobarski prikaz</Link></div>
    <TableBoard tables={tableNumbers} tablesState={tables} orders={orders} requests={requests} onSelect={t=>router.push("/tables?table="+t)}/>
    <ServiceQueue requests={requests} tablesState={tables}/>
    <VipProfiles/>
    <PartyReset/>
    <section><h2>Poslednje aktivne porudžbine</h2><div className="ops-cards">{orders.filter(o=>o.status!=="Servirano").sort((a,b)=>b.time-a.time).slice(0,12).map(o=><article className="ops-card" key={o.id}><h3>Sto {o.table}</h3><p>{o.status}</p><strong>{formatDin(orderTotal(o))}</strong></article>)}</div></section>
    <section><h2>Izveštaji završenih večeri</h2>{history.map(n=><details className="ops-card session-details" key={n.id}><summary>{showTime(n.startedAt)} · {formatDin(n.report?.total)}</summary>{n.report && <Summary report={n.report}/>}</details>)}
      {!history.length && <p className="board-hint">Izveštaj se čuva kada završite prvo veče.</p>}</section>
  </main>;
}
