"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { availableServings, isBottleStock, stockThreshold } from "@/lib/stockUnits";

export function StockAlerts({ items, showLink = false }) {
  const [expanded, setExpanded] = useState(false);
  const warnings = items.map(item => ({ ...item, servings: availableServings(item) }))
    .filter(item => item.servings !== null && item.servings <= stockThreshold(item))
    .sort((a, b) => a.servings - b.servings || String(a.name).localeCompare(String(b.name), "sr"));
  if (!warnings.length) return null;
  const empty = warnings.filter(item => item.servings === 0).length;
  return (
    <section className="stock-alerts" aria-label="Upozorenja za dopunu">
      <div className="stock-alert-heading">
        <div><p className="board-eyebrow">Zalihe</p><h2>Vreme je za dopunu</h2></div>
        <span className="stock-alert-count">{warnings.length} artikala</span>
      </div>
      <p>{empty > 0 ? empty + " artikala bez raspoloživih doza. " : ""}Prikazano je stanje prema podešenim pragovima.</p>
      <div className="stock-alert-list">
        {(expanded ? warnings : warnings.slice(0, 6)).map(item => (
          <div key={item.id} className={item.servings === 0 ? "stock-alert-item empty" : "stock-alert-item"}>
            <strong>{item.name}</strong><span>{item.servings === 0 ? "Nema na stanju" : item.servings + (isBottleStock(item) ? " doza" : " kom")}</span>
            <small>Predlog dopune do praga rezerve · {Math.max(1, stockThreshold(item) * 2) - item.servings > 0 ? Math.max(1, stockThreshold(item) * 2) - item.servings : 0} {isBottleStock(item) ? "doza" : "kom"}</small>
          </div>
        ))}
      </div>
      <div className="stock-alert-actions">
        {warnings.length > 6 && <button type="button" onClick={() => setExpanded(!expanded)}>{expanded ? "Prikaži manje" : "Prikaži sve"}</button>}
        {showLink && <Link href="/inventory">Otvori inventar</Link>}
      </div>
    </section>
  );
}

export default function LiveStockAlerts() {
  const [items, setItems] = useState([]);
  useEffect(() => onSnapshot(collection(db, "inventory"), snap => {
    setItems(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, () => setItems([])), []);
  return <StockAlerts items={items} showLink />;
}
