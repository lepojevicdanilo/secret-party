import { collection, doc, getDocs, increment, updateDoc, writeBatch } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { orderTotal } from "@/lib/orderTotal";
import { stockDeduction } from "@/lib/stockUnits";

export function currentTableOrders(orders, table, state = {}) {
  const matching = orders.filter(order => Number(order.table) === Number(table));
  if (state.activeSessionId) return matching.filter(order => order.sessionId === state.activeSessionId);
  if (state.lastSessionId) return [];
  return matching.filter(order => !order.sessionId);
}
export function sumOrders(orders) {
  return orders.reduce((sum, order) => sum + orderTotal(order), 0);
}
export async function startTableSession(table, waiter = "", legacyOrders = []) {
  const ref = doc(collection(db, "tableSessions"));
  const batch = writeBatch(db);
  batch.set(ref, { table: String(table), waiter, status: "Aktivna", startedAt: Date.now() });
  batch.set(doc(db, "tables", String(table)), { activeSessionId: ref.id, waiter, occupied: true }, { merge: true });
  for (const order of legacyOrders) batch.update(doc(db, "orders", order.id), { sessionId: ref.id });
  await batch.commit();
}
export async function closeTableSession(table, sessionId, orders) {
  const batch = writeBatch(db);
  batch.update(doc(db, "tableSessions", sessionId), { status: "Zatvorena", closedAt: Date.now(), total: sumOrders(orders) });
  batch.set(doc(db, "tables", String(table)), {
    activeSessionId: null, lastSessionId: sessionId, occupied: false, reservationName: "", reservationId: null, waiter: ""
  }, { merge: true });
  await batch.commit();
}
export async function changeOrderStatus(order, status) {
  if(!order || order.status===status)return;
  const {auth}=await import("@/lib/firebase");
  const token=await auth.currentUser?.getIdToken();
  if(!token)throw Error("Prijava je obavezna.");
  const response=await fetch("/api/staff/order",{method:"POST",headers:{Authorization:"Bearer "+token,"Content-Type":"application/json"},body:JSON.stringify({id:order.id,status})});
  if(!response.ok)throw Error((await response.json()).error || "Izmena nije uspela.");
}
export function nightDate(timestamp = Date.now()) {
  const date = new Date(Number(timestamp));
  if (Number.isNaN(date.getTime())) return null;
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Belgrade", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", hourCycle: "h23"
  }).formatToParts(date).map(part => [part.type, part.value]));
  let day = parts.year + "-" + parts.month + "-" + parts.day;
  if (Number(parts.hour) < 6) {
    const previous = new Date(day + "T12:00:00Z");
    previous.setUTCDate(previous.getUTCDate() - 1);
    day = previous.toISOString().slice(0, 10);
  } else if (Number(parts.hour) < 18) return null;
  return day;
}
export function defaultNightDate() {
  const now = Date.now();
  const parts = Object.fromEntries(new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Belgrade", year: "numeric", month: "2-digit", day: "2-digit"
  }).formatToParts(now).map(part => [part.type, part.value]));
  return nightDate(now) || parts.year + "-" + parts.month + "-" + parts.day;
}
export const requestLabels = { waiter: "Pozovi konobara", bill: "Zatraži račun" };
