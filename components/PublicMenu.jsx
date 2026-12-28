"use client";

import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import OfferBanner from "@/components/OfferBanner";
import MenuCatalog from "@/components/MenuCatalog";

export default function PublicMenu() {
  const [items, setItems] = useState([]);
  const [state, setState] = useState("loading");

  useEffect(() => onSnapshot(collection(db, "menu"), snapshot => {
    setItems(snapshot.docs.map(item => ({ id: item.id, ...item.data() })));
    setState("ready");
  }, () => setState("error")), []);

  return (
    <section className="sp-menu" id="meni" aria-labelledby="menu-heading">
      <div className="sp-section-heading">
        <div><p className="sp-eyebrow">Ponuda kluba</p><h2 id="menu-heading">Karta pića</h2></div>
        <span className="sp-menu-note">Cene u dinarima</span>
      </div>
      <OfferBanner/>
      {state === "loading" && <p className="sp-message">Učitavanje menija…</p>}
      {state === "error" && <p className="sp-message">Meni trenutno nije dostupan. Pokušajte ponovo.</p>}
      {state === "ready" && !items.length && <p className="sp-message">Meni još nije objavljen.</p>}
      {state === "ready" && items.length > 0 && <MenuCatalog items={items} />}
    </section>
  );
}
