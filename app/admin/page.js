"use client";

import { useEffect, useRef, useState } from "react";
import useOrderSound from "@/lib/useOrderSound";
import LiveStockAlerts from "@/components/StockAlerts";
import { stockDeduction } from "@/lib/stockUnits";

import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  increment,
  getDocs,
  deleteDoc
} from "firebase/firestore";

export default function ClubAdmin() {

  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("SVE");
  const [newIds, setNewIds] = useState([]);

  const prevRef = useRef(null);
  const sound = useOrderSound();
const notifyRef = useRef(sound.notify);
useEffect(() => { notifyRef.current = sound.notify; }, [sound.notify]);

  const router = useRouter();
const obrisiServirane = async () => {

  const servirane = orders.filter(
    order => order.status === "Servirano"
  );


  for (const order of servirane) {

    await deleteDoc(
      doc(db, "orders", order.id)
    );

  }


  console.log(
    "Obrisano serviranih porudzbina:",
    servirane.length
  );

};
  //  AUTH
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (user) => {
      if (!user) router.push("/login");
    });
    return () => unsub();
  }, [router]);

  //  LIVE ORDERS ENGINE
  useEffect(() => {
    const unsub = onSnapshot(collection(db, "orders"), (snap) => {

      const data = snap.docs.map(d => ({
        id: d.id,
        ...d.data()
      }));

      const prev = prevRef.current || [];

      const newOnes = prevRef.current === null ? [] : data.filter(
        o => !prev.some(p => p.id === o.id)
      );

      if (newOnes.length > 0) {

        notifyRef.current();

        //  VIBRATION
        if (navigator.vibrate) {
          navigator.vibrate([200, 100, 200]);
        }

        setNewIds(newOnes.map(o => o.id));

        setTimeout(() => setNewIds([]), 4000);
      }

      prevRef.current = data;
      setOrders(data);
    });

    return () => unsub();
  }, []);

const setStatus = async (id,status)=>{


const order =
orders.find(o=>o.id===id);



await updateDoc(

doc(db,"orders",id),

{
status
}

);



console.log("PORUDZBINA:", order);
console.log("ITEMI:", order.items);
if(status==="Servirano" && order.status !== "Servirano"){


const inventory = await getDocs(collection(db, "inventory"));
const normalize = name => String(name || "").trim().toLocaleLowerCase("sr");
for (const item of order.items || []) {
  const linked = inventory.docs.find(entry => entry.id === item.id || entry.data().menuId === item.id);
  const matches = inventory.docs.filter(entry => normalize(entry.data().name) === normalize(item.name));
  const entry = linked || (matches.length === 1 ? matches[0] : null);
  if (entry) await updateDoc(entry.ref, { quantity: increment(-stockDeduction(entry.data(), item.quantity)) });
}
}
};

  const filtered = orders.filter(o =>
    filter === "SVE" ? true : o.status === filter
  );

  return (
    <main className="min-h-screen bg-[#100e17] text-white">

      <div className="sound-control"><button type="button" onClick={sound.toggle} aria-pressed={sound.enabled}>{sound.enabled ? "Zvuk uključen" : "Uključi zvuk porudžbina"}</button>{sound.error && <span>Pregledač nije omogućio reprodukciju. Pokušajte ponovo.</span>}</div>
      {/* TOP BAR */}
      <div className="sticky top-0 z-50 bg-[#100e17]/80 backdrop-blur border-b border-white/10 p-3 flex justify-between items-center">

        <h1 className="text-xl font-bold tracking-widest text-violet-500">
           CLUB CONTROL
        </h1>

        <div className="flex gap-2">
<button
  onClick={obrisiServirane}
  className="bg-violet-600 px-3 py-1 rounded text-xs font-bold"
>
  Obriši Obriši poslužene
</button>
          {["SVE", "Čeka", "U pripremi", "Servirano"].map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1 rounded text-xs transition
                ${filter === f
                  ? "bg-violet-600 text-white"
                  : "bg-[#261e31] text-gray-300"
                }`}
            >
              {f}
            </button>
          ))}

        </div>

      </div>



      <LiveStockAlerts />
      {/* GRID */}
      <div className="grid gap-3 p-3">

        {filtered.map(order => {

          const isNew = newIds.includes(order.id);

          return (
            <div
              key={order.id}
              className={`
                rounded-xl p-4 border transition-all

                ${isNew
                  ? "border-violet-500 shadow-lg shadow-violet-500/40 animate-pulse scale-[1.01]"
                  : "border-white/10 bg-[#1b1624]"
                }
              `}
            >

              {/* HEADER */}
              <div className="flex justify-between items-center mb-2">

                <div>
                  <div className="text-sm text-gray-400">
                     Sto {order.table}
                  </div>
                  <div className="text-[10px] text-gray-500">
                    #{order.id.slice(0, 6)}
                  </div>
                </div>

                <div className={`
                  text-xs font-bold px-2 py-1 rounded
                  ${order.status === "Čeka" && "bg-violet-500 text-black"}
                  ${order.status === "U pripremi" && "bg-violet-500 text-white"}
                  ${order.status === "Servirano" && "bg-violet-500 text-black"}
                `}>
                  {order.status}
                </div>

              </div>

              {/* ITEMS */}
              <div className="space-y-1 text-sm mb-3">

                {order.items?.map((i, idx) => (
                  <div key={idx} className="flex justify-between">
                    <span>{i.name} × {i.quantity}</span>
                    <span className="text-violet-400">
                      {i.price * i.quantity} din
                    </span>
                  </div>
                ))}

              </div>

{/* TOTAL */}
<div className="border-t border-white/10 pt-2 flex justify-between font-bold">

  <span>Total</span>

  <span className="text-violet-400">

    {
      order.total ??
      order.items?.reduce(
        (sum,item)=>
          sum + (item.price * item.quantity),
        0
      )
    } din

  </span>

</div>

              {/* ACTIONS */}
              <div className="flex gap-2 mt-3">

                <button
                  onClick={() => setStatus(order.id, "Čeka")}
                  className="bg-violet-500 text-black px-3 py-1 rounded text-xs"
                >
                  Čeka
                </button>

                <button
                  onClick={() => setStatus(order.id, "U pripremi")}
                  className="bg-violet-600 px-3 py-1 rounded text-xs"
                >
                  Priprema
                </button>

                <button
                  onClick={() => setStatus(order.id, "Servirano")}
                  className="bg-violet-500 text-black px-3 py-1 rounded text-xs"
                >
                  OK
                </button>

              </div>

            </div>
          );
        })}

      </div>

    </main>
  );
}
