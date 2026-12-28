"use client";
import { useEffect, useState } from "react";
import { currentTableOrders, sumOrders } from "@/lib/clubOperations";
import ClubFloorMap from "@/components/ClubFloorMap";
import { formatDin } from "@/lib/orderTotal";

const statuses = [
  { id: "free", label: "Slobodan" }, { id: "reserved", label: "Rezervisan" },
  { id: "waiting", label: "Čeka" }, { id: "preparing", label: "U pripremi" }, { id: "hot", label: "HOT" }
];
function tableStatus(state, orders, now) {
  const waiting = orders.filter(o => o.status === "Čeka");
  const stamps = waiting.map(o => Number(o.time)).filter(t => t > 0);
  const minutes = stamps.length && now ? Math.max(0, Math.floor((now - Math.min(...stamps)) / 60000)) : null;
  if (minutes !== null && minutes >= 10) return { id: "hot", minutes };
  if (waiting.length) return { id: "waiting", minutes };
  if (orders.some(o => o.status === "U pripremi")) return { id: "preparing", minutes: null };
  if (state.activeSessionId || state.occupied || state.reservationName) return { id: "reserved", minutes: null };
  return { id: "free", minutes: null };
}
export default function TableBoard({ tables, tablesState, orders, requests = [], onSelect }) {
  const [now, setNow] = useState(null);
  const [filter, setFilter] = useState("all");
  const [view, setView] = useState("map");
  useEffect(() => { const refresh = () => setNow(Date.now()); refresh(); const timer = setInterval(refresh, 15000); return () => clearInterval(timer); }, []);
  const board = tables.map(table => {
    const state = tablesState[table] || {};
    const current = currentTableOrders(orders, table, state);
    return { table, state, total: sumOrders(current), zone: state.zone || "Glavna sala",
      calls: requests.filter(r => Number(r.table) === table && (r.sessionId || null) === (state.activeSessionId || null)).length,
      ...tableStatus(state, current, now) };
  });
  const zones = [...new Set(board.map(t => t.zone))].sort((a,b) => a === "VIP" ? -1 : b === "VIP" ? 1 : a.localeCompare(b, "sr"));
  const visible = board.filter(t => filter === "all" || t.id === filter);
  return <section className="table-board">
    <div className="table-board-heading"><div><p className="board-eyebrow">Uživo</p><h1>Mapa stolova</h1></div><span className="board-live"><i /> Aktivni pregled</span></div>
    <div className="floor-view-switch"><button aria-pressed={view === "map"} onClick={() => setView("map")}>Mapa kluba</button><button aria-pressed={view === "list"} onClick={() => setView("list")}>Lista stolova</button></div>
    <div className="board-filters">
      <button className={"board-filter " + (filter === "all" ? "selected" : "")} onClick={() => setFilter("all")}>Svi <b>{board.length}</b></button>
      {statuses.map(s => <button key={s.id} data-status={s.id} className={"board-filter " + (filter === s.id ? "selected" : "")} onClick={() => setFilter(s.id)}><i />{s.label} <b>{board.filter(t => t.id === s.id).length}</b></button>)}
    </div>
    {view === "map" && <ClubFloorMap board={board} onSelect={onSelect} filter={filter} />}
    <p className="board-hint">HOT znači da porudžbina čeka najmanje 10 minuta. Potrošnja se računa za trenutnu sesiju.</p>
    {view === "list" && zones.map(zone => {
      const group = visible.filter(t => t.zone === zone).sort((a,b) => (Number(a.state.floorPosition) || a.table) - (Number(b.state.floorPosition) || b.table));
      if (!group.length) return null;
      return <div className="floor-zone" key={zone}><h2>{zone}</h2><div className="board-grid">
        {group.map(t => <button key={t.table} className="table-tile" data-status={t.id} onClick={() => onSelect(t.table)}>
          <span className="tile-status"><i />{statuses.find(s => s.id === t.id)?.label}</span><strong>Sto {t.table}</strong>
          <span className="tile-total">{formatDin(t.total)}</span>
          <span className="tile-detail">{t.minutes !== null ? t.minutes + " min čekanja" : t.state.reservationName || t.state.waiter || " "}</span>
          {t.calls > 0 && <span className="tile-call">{t.calls} poziv(a)</span>}
        </button>)}
      </div></div>;
    })}
    {!visible.length && <p className="board-hint">Nema stolova sa ovim statusom.</p>}
  </section>;
}
