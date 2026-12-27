"use client";

import { useEffect, useMemo, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { availableServings } from "@/lib/stockUnits";

const normalize = name => String(name || "").trim().toLocaleLowerCase("sr").replace(/\s+/g, " ");

export default function useMenuStock() {
  const [inventory, setInventory] = useState(null);
  useEffect(() => onSnapshot(collection(db, "inventory"), snapshot => {
    setInventory(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
  }, () => setInventory([])), []);

  return useMemo(() => {
    const byId = new Map(), byName = new Map();
    for (const entry of inventory || []) {
      const quantity = availableServings(entry);
      if (quantity === null) continue;
      byId.set(entry.id, quantity);
      if (entry.menuId) byId.set(entry.menuId, quantity);
      const name = normalize(entry.name);
      if (name) byName.set(name, byName.has(name) ? null : quantity);
    }
    return item => {
      if (inventory === null) return null;
      return byId.get(item.id) ?? byName.get(normalize(item.name)) ?? null;
    };
  }, [inventory]);
}
