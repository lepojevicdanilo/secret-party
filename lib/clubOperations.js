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
  if (!order || order.status === status) return;
  if (status === "Servirano" && !order.stockApplied && order.status !== "Servirano") {
    const inventory = await getDocs(collection(db, "inventory"));
    const normalize = name => String(name || "").trim().toLocaleLowerCase("sr");
    const batch = writeBatch(db);
    for (const item of order.items || []) {
      const linked = inventory.docs.find(entry => entry.id === item.id || entry.data().menuId === item.id);
      const matches = inventory.docs.filter(entry => normalize(entry.data().name) === normalize(item.name));
      const entry = linked || (matches.length === 1 ? matches[0] : null);
      if (entry) batch.update(entry.ref, { quantity: increment(-stockDeduction(entry.data(), item.quantity)) });
    }
    batch.update(doc(db, "orders", order.id), { status, stockApplied: true, servedAt: Date.now() });
    await batch.commit();
  } else await updateDoc(doc(db, "orders", order.id), { status, ...(order.status === "Servirano" ? { stockApplied: true } : {}), ...(status === "Servirano" ? { servedAt: Date.now() } : {}) });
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
