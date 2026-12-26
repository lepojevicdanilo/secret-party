"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { menuTone } from "@/lib/menuTone";

export default function PublicMenu() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading");
  const [category, setCategory] = useState("Sve");

  useEffect(() => onSnapshot(collection(db, "menu"), (snapshot) => {
    setItems(snapshot.docs.map((item) => ({ id: item.id, ...item.data() })));
    setState("ready");
  }, () => setState("error")), []);

  const categories = useMemo(() => ["Sve", ...Array.from(new Set(
    items.map((item) => item.category || "Ostalo")
  )).sort((a, b) => a.localeCompare(b, "sr"))], [items]);

  const visible = items.filter((item) => category === "Sve" || (item.category || "Ostalo") === category)
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "sr"));

  return (
    <section className="sp-menu" id="meni" aria-labelledby="menu-heading">
      <div className="sp-section-heading">
        <div><p className="sp-eyebrow">Ponuda kluba</p><h2 id="menu-heading">Karta pića</h2></div>
        <span className="sp-menu-note">Cene u dinarima</span>
      </div>
      {state === "ready" && items.length > 0 && (
        <div className="sp-filters" aria-label="Kategorije">
          {categories.map((name) => <button key={name} type="button" aria-pressed={category === name}
            className={category === name ? "sp-filter active" : "sp-filter"} onClick={() => setCategory(name)}>{name}</button>)}
        </div>
      )}
      {state === "loading" && <p className="sp-message">Učitavanje menija…</p>}
      {state === "error" && <p className="sp-message">Meni trenutno nije dostupan. Pokušajte osvežiti stranicu.</p>}
      {state === "ready" && !items.length && <p className="sp-message">Meni još nije objavljen.</p>}
      {state === "ready" && visible.length > 0 && (
        <div className="sp-items">
          {visible.map((item) => (
            <article className="sp-item menu-tile" data-status={menuTone(item.category)} key={item.id}>
              <div><p className="sp-item-category">{item.category || "Ostalo"}</p><h3>{item.name}</h3></div>
              <span className="sp-price">{Number(item.price || 0).toLocaleString("sr-RS")} <small>din</small></span>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
