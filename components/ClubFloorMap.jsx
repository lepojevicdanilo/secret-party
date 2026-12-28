"use client";
import { useRef, useState } from "react";
import { doc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { formatDin } from "@/lib/orderTotal";

function defaultPosition(table) {
  const side = table <= 35 ? 0 : 1;
  const index = (table - 1) % 35;
  return { x: (side ? 65 : 7) + (index % 5) * 7, y: 27 + Math.floor(index / 5) * 9 };
}
function position(table, state) {
  const fallback = defaultPosition(table);
  return Number.isFinite(state?.mapX) && Number.isFinite(state?.mapY)
    ? { x: state.mapX, y: state.mapY } : fallback;
}
function FloorArtwork() {
  return <svg className="floor-art" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <pattern id="floorTile" width="44" height="28" patternUnits="userSpaceOnUse">
        <rect width="44" height="28" fill="#28222b"/><path d="M0 0H44V28H0Z M22 0V28" fill="none" stroke="#51404a" strokeWidth="1"/>
      </pattern>
      <pattern id="stoneWall" width="43" height="20" patternUnits="userSpaceOnUse">
        <rect width="43" height="20" fill="#634b3d"/><path d="M0 0H43M0 10H43M14 0V10M33 10V20" stroke="#34291f" strokeWidth="2"/>
      </pattern>
      <radialGradient id="danceGlow"><stop stopColor="#75519c"/><stop offset="1" stopColor="#30203f"/></radialGradient>
      <linearGradient id="windowGlow" x2="0" y2="1"><stop stopColor="#d8edf2"/><stop offset="1" stopColor="#779ba6"/></linearGradient>
    </defs>
    <rect width="1000" height="700" rx="18" fill="url(#floorTile)"/>
    <path d="M12 110V14H988V110 M12 110V686H988V110" fill="none" stroke="url(#stoneWall)" strokeWidth="20" strokeLinejoin="round"/>
    {[55,125,195,265,335,665,735,805,875,945].map(x => <g key={x}>
      <path d={`M${x-20} 72V41 Q${x} 17 ${x+20} 41V72Z`} fill="#8a6144" stroke="#b3835d" strokeWidth="3"/>
      <path d={`M${x-14} 65V43 Q${x} 26 ${x+14} 43V65Z`} fill="url(#windowGlow)" opacity=".82"/>
      <path d={`M${x} 37V65 M${x-14} 53H${x+14}`} stroke="#725640" strokeWidth="2"/>
    </g>)}
    <rect x="423" y="23" width="154" height="66" rx="10" fill="#30243b" stroke="#bf88e7" strokeWidth="2"/>
    <path d="M443 47H557 M451 57H549" stroke="#ad72d8" strokeWidth="3" opacity=".75"/>
    <text x="500" y="77" textAnchor="middle" className="floor-art-label">DJ / bina</text>
    <rect x="632" y="484" width="330" height="111" rx="16" fill="#713c842b" stroke="#b57bd0" strokeDasharray="6 5"/>
    <text x="798" y="605" textAnchor="middle" className="floor-art-label muted">VIP · predlog</text>
    <rect x="415" y="151" width="170" height="427" rx="24" fill="url(#danceGlow)" stroke="#ac76d8" strokeWidth="2" strokeDasharray="7 6"/>
    {[202,258,314,370,426,482,538].map(y => <path key={y} d={`M432 ${y}H568`} stroke="#b690e2" opacity=".18"/>)}
    <text x="500" y="354" textAnchor="middle" className="floor-art-label">Prostor za igru</text>
    <rect x="40" y="610" width="290" height="58" rx="15" fill="#51382d" stroke="#bd895d" strokeWidth="3"/>
    <path d="M56 622H314" stroke="#d9a36c" strokeWidth="3"/>
    <text x="185" y="650" textAnchor="middle" className="floor-art-label">Šank</text>
    <path d="M440 684V634H560V684" fill="#1a171f" stroke="#92735c" strokeWidth="3"/>
    <text x="500" y="662" textAnchor="middle" className="floor-art-label">Ulaz</text>
    <text x="818" y="650" textAnchor="middle" className="floor-art-label muted">Raspored po potrebi</text>
  </svg>;
}
export default function ClubFloorMap({ board, onSelect, filter = "all" }) {
  const canvas = useRef(null);
  const dragging = useRef(null);
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  function edit() {
    setDraft(Object.fromEntries(board.map(t => [t.table, position(t.table, t.state)])));
    setMessage(""); setEditing(true);
  }
  function move(table, x, y) {
    setDraft(prev => ({ ...prev, [table]: { x: Math.round(Math.max(3, Math.min(97, x)) * 10) / 10,
      y: Math.round(Math.max(4, Math.min(96, y)) * 10) / 10 } }));
  }
  function pointerMove(e, table) {
    if (dragging.current !== table || !canvas.current) return;
    const rect = canvas.current.getBoundingClientRect();
    move(table, (e.clientX - rect.left) / rect.width * 100, (e.clientY - rect.top) / rect.height * 100);
  }
  async function save() {
    setSaving(true); setMessage("");
    try {
      const batch = writeBatch(db);
      let changes = 0;
      for (const t of board) {
        const old = position(t.table, t.state), next = draft[t.table];
        if (next && (old.x !== next.x || old.y !== next.y)) {
          batch.set(doc(db, "tables", String(t.table)), { mapX: next.x, mapY: next.y }, { merge: true });
          changes++;
        }
      }
      if (changes) await batch.commit();
      setEditing(false); setMessage("Raspored je sačuvan.");
    } catch { setMessage("Raspored nije sačuvan. Pokušajte ponovo."); }
    finally { setSaving(false); }
  }
  return <section className="club-floor-map">
    <div className="floor-map-toolbar"><div><p className="board-eyebrow">Plan prostora</p><h2>Interaktivna mapa kluba</h2></div>
      <div className="floor-map-actions">{editing ? <>
        <button disabled={saving} onClick={() => setDraft(Object.fromEntries(board.map(t => [t.table, defaultPosition(t.table)])))}>Vrati predlog</button>
        <button disabled={saving} onClick={() => { setEditing(false); setMessage(""); }}>Otkaži</button>
        <button disabled={saving} onClick={save}>Sačuvaj raspored</button>
      </> : <button onClick={edit}>Uredi raspored</button>}</div>
    </div>
    <p className="board-hint">{editing ? "Prevuci barske stolove na željena mesta. Strelice na tastaturi pomeraju fokusirani sto." : "Predlog prema fotografijama. Klikni barski sto za detalje, ili uredi njegov položaj."}</p>
    {message && <p role="status" className="board-hint">{message}</p>}
    <div className="floor-scroll"><div className="floor-canvas" ref={canvas}>
      <FloorArtwork />
      {board.map(t => {
        const p = editing ? draft[t.table] || position(t.table, t.state) : position(t.table, t.state);
        return <button key={t.table} type="button" className={"floor-table " + (editing ? "editing" : "") + (!editing && filter !== "all" && t.id !== filter ? " dimmed" : "")}
          data-status={t.id} style={{ left: p.x + "%", top: p.y + "%" }}
          aria-label={"Sto " + t.table + ", " + t.id + ", " + formatDin(t.total)}
          title={"Sto " + t.table + " · " + formatDin(t.total) + (t.state.reservationName ? " · " + t.state.reservationName : "") + (t.state.waiter ? " · " + t.state.waiter : "")}
          onClick={() => !editing && onSelect(t.table)}
          onPointerDown={e => { if (editing) { dragging.current = t.table; e.currentTarget.setPointerCapture(e.pointerId); } }}
          onPointerMove={e => pointerMove(e, t.table)}
          onPointerUp={() => { dragging.current = null; }}
          onPointerCancel={() => { dragging.current = null; }}
          onKeyDown={e => {
            if (!editing) return;
            const delta = { ArrowLeft: [-1,0], ArrowRight: [1,0], ArrowUp: [0,-1], ArrowDown: [0,1] }[e.key];
            if (delta) { e.preventDefault(); move(t.table, p.x + delta[0], p.y + delta[1]); }
          }}>
          <span className="floor-table-top">{t.table}</span>{t.state.reservationName && !editing && <span className="floor-table-name">{t.state.reservationName}</span>}{t.calls > 0 && <i className="floor-call-dot" />}
        </button>;
      })}
    </div></div>
    <p className="floor-map-mobile-hint">Na telefonu prevuci mapu vodoravno za detaljniji prikaz.</p>
  </section>;
}
