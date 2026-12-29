"use client";
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { orderTotal } from "@/lib/orderTotal";

export function useCollection(name) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState(false);
  const [errorCode, setErrorCode] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => onSnapshot(collection(db, name), snap => {
    setRows(snap.docs.map(d => ({ ...d.data(), id: d.id }))); setError(false); setErrorCode(""); setLoading(false);
  }, err => { setError(true); setErrorCode(err.code || ""); setLoading(false); }), [name]);
  return { rows, error, errorCode, loading };
}
export function localDay(date = new Date()) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Belgrade", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(date).map(p => [p.type, p.value]));
  return parts.year + "-" + parts.month + "-" + parts.day;
}
export function activeOffer(offer, now = Date.now()) {
  return offer.active && (!offer.startsAt || Number(offer.startsAt) <= now) && (!offer.endsAt || Number(offer.endsAt) > now);
}
export function nightSummary(orders, startedAt, endedAt = Date.now()) {
  const selected = orders.filter(o => Number(o.time) >= startedAt && Number(o.time) <= endedAt);
  const served = selected.filter(o => o.status === "Servirano");
  const tables = {}, drinks = {};
  let total = 0;
  for (const order of served) {
    const value = orderTotal(order); total += value;
    tables[order.table] = (tables[order.table] || 0) + value;
    for (const item of order.items || []) drinks[item.name] = (drinks[item.name] || 0) + Number(item.quantity || 0);
  }
  const top = values => Object.entries(values).sort((a,b) => b[1] - a[1]).slice(0,10);
  return { total, orders: selected.length, served: served.length, pending: selected.length - served.length,
    topTables: top(tables), topDrinks: top(drinks) };
}
export function dateTime(day, time) {
  return day && time ? new Date(day + "T" + time).getTime() : null;
}
export function showTime(time) {
  return time ? new Date(time).toLocaleString("sr-RS", { timeZone: "Europe/Belgrade", hourCycle: "h23" }) : "—";
}
export const themes = { lime: "Hrom i limeta", violet: "Neon ljubičasta", gold: "Zlatni VIP", teal: "Tirkizna" };
