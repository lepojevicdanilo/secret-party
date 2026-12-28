"use client";
import { useEffect, useMemo, useState } from "react";
import DatePicker from "@/components/DatePicker";
import StaffGuard from "@/components/StaffGuard";
import { useClubData } from "@/lib/useClubData";
import { defaultNightDate, nightDate } from "@/lib/clubOperations";
import { formatDin, orderTotal } from "@/lib/orderTotal";
function AnalyticsContent() {
  const { orders } = useClubData();
  const [day, setDay] = useState("");
  const [all, setAll] = useState(false);
  useEffect(() => setDay(defaultNightDate()), []);
  const report = useMemo(() => {
    const selected = orders.filter(o => all || (day && nightDate(o.time) === day));
    const served = selected.filter(o => o.status === "Servirano");
    const timed = served.filter(o => Number(o.servedAt) >= Number(o.time) && Number(o.time) > 0);
    const avgMinutes = timed.length ? Math.round(timed.reduce((sum,o) => sum + Number(o.servedAt) - Number(o.time), 0) / timed.length / 60000) : null;
    const tables = {}, sessions = {}, items = {};
    let total = 0;
    for (const o of served) {
      const value = orderTotal(o); total += value;
      tables[o.table] = (tables[o.table] || 0) + value;
      const key = o.sessionId || "legacy-" + o.table;
      if (!sessions[key]) sessions[key] = { table: o.table, value: 0, legacy: !o.sessionId };
      sessions[key].value += value;
      for (const i of o.items || []) items[i.name] = (items[i.name] || 0) + Number(i.quantity || 0);
    }
    const sort = entries => entries.sort((a,b) => b[1] - a[1]);
    return { selected: selected.length, served: served.length, total, avgMinutes, tables: sort(Object.entries(tables)),
      items: sort(Object.entries(items)), sessions: Object.entries(sessions).sort((a,b) => b[1].value - a[1].value) };
  }, [orders, day, all]);
  return <main className="operations-page"><p className="board-eyebrow">Izveštaji</p><h1>Noćna analitika</h1>
    <div className="ops-controls">{!all && <DatePicker label="Datum večeri" value={day} onChange={setDay}/>}
      <label><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} /> Svi datumi</label></div>
    <p className="board-hint">Veče traje od 18 do 6 časova po vremenu u Beogradu. Iznosi obuhvataju servirane porudžbine i ne potvrđuju naplatu.</p>
    <div className="ops-cards">{[["Servirano", formatDin(report.total)], ["Porudžbine", report.selected], ["Servirane", report.served], ["Prosečno do serviranja", report.avgMinutes === null ? "Nema podataka" : report.avgMinutes + " min"],
      ["Prosek servirane", formatDin(report.served ? Math.round(report.total / report.served) : 0)]].map(([label,value]) =>
      <article className="ops-card" key={label}><p>{label}</p><strong>{value}</strong></article>)}</div>
    <div className="report-grid">
      <section className="ops-card"><h2>Najveća potrošnja po sesiji</h2>{report.sessions.slice(0,10).map(([id,s]) =>
        <div className="report-line" key={id}><span>Sto {s.table} {s.legacy ? "· ranije" : ""}</span><b>{formatDin(s.value)}</b></div>)}</section>
      <section className="ops-card"><h2>Potrošnja po stolu</h2>{report.tables.map(([table,value]) =>
        <div className="report-line" key={table}><span>Sto {table}</span><b>{formatDin(value)}</b></div>)}</section>
      <section className="ops-card"><h2>Najprodavanije</h2>{report.items.slice(0,10).map(([name,count]) =>
        <div className="report-line" key={name}><span>{name}</span><b>{count}</b></div>)}</section>
    </div>
  </main>;
}
export default function AnalyticsPage() { return <StaffGuard><AnalyticsContent /></StaffGuard>; }
