"use client";

import { useMemo, useState } from "react";
import { menuTone } from "@/lib/menuTone";
import { formatDin } from "@/lib/orderTotal";

const special = name => /specijal/i.test(String(name).normalize("NFD").replace(/[\u0300-\u036f]/g,""));

export default function MenuCatalog({ items, onAdd, availableToAdd }) {
  const [category, setCategory] = useState("Sve");
  const [search, setSearch] = useState("");
  const groups = useMemo(() => {
    const result = new Map();
    for (const item of items) {
      const name = item.category || "Ostalo";
      if (!result.has(name)) result.set(name, []);
      result.get(name).push(item);
    }
    return [...result.entries()].sort(([a], [b]) => Number(special(a)) - Number(special(b)) || a.localeCompare(b, "sr"));
  }, [items]);
  const term = search.trim().toLocaleLowerCase("sr");
  const visible = groups
    .filter(([name]) => category === "Sve" || name === category)
    .map(([name, drinks]) => [name, drinks.filter(item => String(item.name || "").toLocaleLowerCase("sr").includes(term))
      .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "sr"))])
    .filter(([, drinks]) => drinks.length > 0);

  return (
    <div className="catalog">
      <div className="catalog-tools">
        <label className="catalog-search">
          <span>Pretraži pića</span>
          <input type="search" placeholder="Unesi naziv pića" value={search} onChange={e => setSearch(e.target.value)} />
        </label>
        <div className="catalog-filters" aria-label="Kategorije">
          {["Sve", ...groups.map(([name]) => name)].map(name => (
            <button type="button" key={name} aria-pressed={category === name}
              className={(category === name ? "catalog-filter active " : "catalog-filter ") + (special(name) ? "special-filter" : "")}
              onClick={() => setCategory(name)}>{name}</button>
          ))}
        </div>
      </div>
      {!visible.length && <p className="catalog-empty">Nema pića za izabrani prikaz.</p>}
      {visible.map(([name, drinks]) => (
        <section className={"catalog-group " + (special(name) ? "catalog-special" : "")} key={name} data-status={special(name) ? "hot" : menuTone(name)}>
          <div className="catalog-group-heading"><h3>{name}</h3><span>{drinks.length} stavki</span></div>
          <div className="catalog-list">
            {drinks.map(item => {
              const available = availableToAdd ? availableToAdd(item) : undefined;
              const unavailable = availableToAdd && (available === null || available < 1);
              return (
              <article className="catalog-row" key={item.id}>
                <div><h4>{item.name}</h4>{unavailable && <p className="stock-message">{available === null ? "Proverite dostupnost" : "Nema na stanju"} · Pitajte konobara za više informacija.</p>}</div>
                <div className="catalog-row-actions">
                  <strong>{formatDin(item.price)}</strong>
                  {onAdd && <button type="button" onClick={() => onAdd(item)} aria-label={unavailable ? "Proveri dostupnost za " + item.name : "Dodaj " + item.name + " u korpu"}>{unavailable ? "Nedostupno" : "Dodaj"}</button>}
                </div>
              </article>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
