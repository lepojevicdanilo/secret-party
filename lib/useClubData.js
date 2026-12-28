"use client";
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
export function useClubData() {
  const [orders, setOrders] = useState([]);
  const [tables, setTables] = useState({});
  useEffect(() => onSnapshot(collection(db, "orders"), snap => setOrders(snap.docs.map(d => ({ id: d.id, ...d.data() })))), []);
  useEffect(() => onSnapshot(collection(db, "tables"), snap => setTables(Object.fromEntries(snap.docs.map(d => [d.id, d.data()])))), []);
  return { orders, tables };
}
