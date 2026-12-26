"use client";

import { useEffect, useState } from "react";
import { orderTotal, formatDin } from "@/lib/orderTotal";

const statuses = [
  { id: "free", label: "Slobodan" },
  { id: "reserved", label: "Rezervisan" },
  { id: "waiting", label: "Čeka" },
  { id: "preparing", label: "U pripremi" },
  { id: "hot", label: "HOT" }
];

function tableStatus(table, reservation, orders, now) {
  const active = orders.filter(order => Number(order.table) === table && order.status !== "Servirano");
  const waiting = active.filter(order => order.status === "Čeka");
  const oldest = waiting.reduce((time, order) => {
    const stamp = Number(order.time);
    return stamp > 0 ? Math.min(time, stamp) : time;
  }, Infinity);
  const minutes = now && Number.isFinite(oldest) ? Math.max(0, Math.floor((now - oldest) / 60000)) : null;
  if (minutes !== null && minutes >= 10) return { id: "hot", minutes };
  if (waiting.length) return { id: "waiting", minutes };
  if (active.length) return { id: "preparing", minutes: null };
  if (reservation) return { id: "reserved", minutes: null };
  return { id: "free", minutes: null };
}

export default function TableBoard({ tables, tablesState, orders, onSelect }) {
  const [now, setNow] = useState(null);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const refresh = () => setNow(Date.now());
    refresh();
    const interval = setInterval(refresh, 15000);
    return () => clearInterval(interval);
  }, []);

  const board = tables.map(table => ({
    table,
    reservation: tablesState[table]?.reservationName,
    total: orders.filter(order => Number(order.table) === table).reduce((sum, order) => sum + orderTotal(order), 0),
    ...tableStatus(table, tablesState[table]?.reservationName, orders, now)
  }));
  const counts = Object.fromEntries(statuses.map(status => [status.id, board.filter(t => t.id === status.id).length]));

  return (
    <section className="table-board" aria-label="Pregled stolova">
      <div className="table-board-heading">
        <div><p className="board-eyebrow">Uživo</p><h1>Mapa stolova</h1></div>
        <span className="board-live"><i /> Aktivni pregled</span>
      </div>
      <div className="board-filters" aria-label="Filtriraj po statusu">
        <button type="button" className={filter === "all" ? "board-filter selected" : "board-filter"} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>Svi <b>{board.length}</b></button>
        {statuses.map(status => (
          <button key={status.id} type="button" data-status={status.id} aria-pressed={filter === status.id}
            className={filter === status.id ? "board-filter selected" : "board-filter"} onClick={() => setFilter(status.id)}>
            <i /> {status.label} <b>{counts[status.id]}</b>
          </button>
        ))}
      </div>
      <p className="board-hint">HOT označava porudžbinu koja čeka 10 minuta ili duže. Potrošnja obuhvata sve sačuvane porudžbine za sto.</p>
      <div className="board-grid">
        {board.filter(t => filter === "all" || t.id === filter).map(t => (
          <button type="button" key={t.table} className="table-tile" data-status={t.id} onClick={() => onSelect(t.table)}>
            <span className="tile-status"><i />{statuses.find(s => s.id === t.id)?.label}</span>
            <strong>Sto {t.table}</strong>
            <span className="tile-total">Potrošnja: {formatDin(t.total)}</span>
            <span className="tile-detail">{t.minutes !== null ? `${t.minutes} min čekanja` : t.reservation || " "}</span>
          </button>
        ))}
      </div>
      {board.filter(t => filter === "all" || t.id === filter).length === 0 && <p className="board-hint">Nema stolova s ovim statusom.</p>}
    </section>
  );
}

