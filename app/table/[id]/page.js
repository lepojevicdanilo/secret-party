"use client";
import GuestExtras from "@/components/GuestExtras";
import MenuCatalog from "@/components/MenuCatalog";
import useMenuStock from "@/lib/useMenuStock";
import Monogram from "@/components/Monogram";

import { use, useEffect, useState } from "react";
import { db } from "../../../lib/firebase";
import {
  collection,
  onSnapshot,
  addDoc, doc, query, where, runTransaction
} from "firebase/firestore";


export default function TablePage({ params }) {

  const { id: tableId } = use(params);
  const [added, setAdded] = useState(null);
  const stockFor = useMenuStock();
  const [tableState, setTableState] = useState({});
  const [calls, setCalls] = useState([]);
  const [serviceMessage, setServiceMessage] = useState("");
  useEffect(() => onSnapshot(doc(db, "tables", String(tableId)), snap => setTableState(snap.data() || {})), [tableId]);
  useEffect(() => onSnapshot(query(collection(db, "serviceRequests"), where("table", "==", String(tableId))), snap => {
    setCalls(snap.docs.map(d => d.data()).filter(r => r.status === "Novo"));
  }, () => {}), [tableId]);
  useEffect(() => { if (!serviceMessage) return; const timer = setTimeout(() => setServiceMessage(""), 3500); return () => clearTimeout(timer); }, [serviceMessage]);
  async function requestService(type) {
    if (calls.some(r => r.type === type && (r.sessionId || null) === (tableState.activeSessionId || null))) return;
    try {
      await addDoc(collection(db, "serviceRequests"), { table: String(tableId), sessionId: tableState.activeSessionId || null, type, status: "Novo", time: Date.now() });
      setServiceMessage(type === "bill" ? "Zahtev za račun je poslat." : "Konobar je obavešten.");
    } catch { setServiceMessage("Poziv nije poslat. Pokušajte ponovo."); }
  }
  const [menu,setMenu] = useState([]);
  const [cart,setCart] = useState([]);
  const [step, setStep] = useState(0);
  const [intro,setIntro]=useState(true);
const [introStep,setIntroStep]=useState(0);
const [success,setSuccess] = useState(false);
  const [open,setOpen] = useState(false);

  useEffect(() => {

  if (navigator.vibrate) {
    navigator.vibrate(40);
  }

  const timers = [
    setTimeout(() => setStep(1), 500),
    setTimeout(() => setStep(2), 1500),
    setTimeout(() => setStep(3), 2600),
    setTimeout(() => setIntro(false), 4200),
  ];

  return () => timers.forEach(clearTimeout);

}, []);

  useEffect(()=>{

const t1=setTimeout(()=>setIntroStep(1),500);

const t2=setTimeout(()=>setIntroStep(2),1700);

const t3=setTimeout(()=>setIntroStep(3),2700);

const t4=setTimeout(()=>{
setIntro(false);
},3700);

return ()=>{

clearTimeout(t1);
clearTimeout(t2);
clearTimeout(t3);
clearTimeout(t4);

};

},[]);

  useEffect(()=>{

    const unsub = onSnapshot(
      collection(db,"menu"),
      (snap)=>{

        setMenu(
          snap.docs.map(doc=>({
            id:doc.id,
            ...doc.data()
          }))
        );

      }
    );


    return ()=>unsub();

  },[]);



  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(null), 2800);
    return () => clearTimeout(timer);
  }, [added]);

  function availableToAdd(item) {
    const stock = stockFor(item);
    const inCart = cart.find(entry => entry.id === item.id)?.quantity || 0;
    return stock === null ? null : Math.max(0, stock - inCart);
  }
  function warnStock(item, unknown = false) {
    setAdded(previous => ({ name: item.name, warning: true, unknown, sequence: (previous?.sequence || 0) + 1 }));
  }
  function add(item){
    const available = availableToAdd(item);
    if (available === null || available < 1) { warnStock(item, available === null); return; }
    setAdded(previous => ({ name: item.name, sequence: (previous?.sequence || 0) + 1 }));

    setCart(prev=>{

      const exists = prev.find(
        x=>x.id===item.id
      );


      if(exists){

        return prev.map(x=>
          x.id===item.id
          ?
          {
            ...x,
            quantity:x.quantity+1
          }
          :
          x
        );

      }


      return [
        ...prev,
        {
          ...item,
          quantity:1
        }
      ];

    });

  }


function remove(id){

  setCart(prev =>
    prev
      .map(item => {

        if(item.id === id){

          return {
            ...item,
            quantity: item.quantity - 1
          };

        }

        return item;

      })
      .filter(item => item.quantity > 0)
  );

}



 async function order(){
  const unavailable = cart.find(item => { const stock = stockFor(item); return stock === null || item.quantity > stock; });
  if (unavailable) { warnStock(unavailable, stockFor(unavailable) === null); return; }

  if(cart.length===0)
    return;


  try {

    const tableRef=doc(db,"tables",String(tableId));
    const orderRef=doc(collection(db,"orders"));
    const sessionRef=doc(collection(db,"tableSessions"));
    await runTransaction(db,async tx=>{
      const snap=await tx.get(tableRef);
      const state=snap.data() || {};
      const sessionId=state.activeSessionId || sessionRef.id;
      if(!state.activeSessionId) {
        tx.set(sessionRef,{table:String(tableId),waiter:state.waiter || "",status:"Aktivna",startedAt:Date.now()});
        tx.set(tableRef,{activeSessionId:sessionId,occupied:true},{merge:true});
      }
      tx.set(orderRef,{table:String(tableId),sessionId,items:cart,total,time:Date.now(),status:"Čeka"});
    });


    setCart([]);
    setOpen(false);

    setSuccess(true);

    setTimeout(()=>{
      setSuccess(false);
    },2500);


  } catch(error){

    setServiceMessage("Porudžbina nije poslata. Pokušajte ponovo.");

  }

  }



  const total =
    cart.reduce(
      (a,b)=>
      a+(b.price*b.quantity),
      0
    );

return (

<main className="guest-table-page min-h-screen text-white p-4">


{
intro && (

<div className="fixed inset-0 z-[999] overflow-hidden bg-[#100e17]">

<div className="absolute inset-0 bg-gradient-to-br from-black via-[#14001d] to-black"/>

<div className="absolute -left-40 top-10 w-[450px] h-[450px] rounded-full bg-violet-600/25 blur-[180px] animate-float"/>

<div className="absolute -right-40 bottom-0 w-[450px] h-[450px] rounded-full bg-violet-500/20 blur-[180px] animate-float2"/>

<div className="absolute inset-0 bg-[radial-gradient(circle,transparent_20%,black_95%)]"/>

<div className="relative flex h-full flex-col items-center justify-center text-center px-8">

<Monogram className="guest-intro-mark" />

<h1
className={`
mt-10
text-5xl
font-black
tracking-wide
text-white
transition-all
duration-700

${introStep>=1
?"opacity-100 translate-y-0"
:"opacity-0 translate-y-8"}
`}
>

Dobrodošli u

</h1>

<div
className={`
text-4xl sm:text-7xl
font-black
bg-gradient-to-r
from-violet-400
via-violet-500
to-violet-400
text-transparent
bg-clip-text
transition-all
duration-700

${introStep>=1
?"opacity-100 scale-100"
:"opacity-0 scale-90"}
`}
>

SECRET PARTY

</div>

<div
className={`
mt-10
text-xl
text-gray-300
transition-all
duration-700

${introStep>=2
?"opacity-100"
:"opacity-0"}
`}
>

 Sto {tableId} je spreman

</div>

<div
className={`
mt-4
text-gray-500
tracking-[5px]
uppercase
transition-all
duration-500

${introStep>=3
?"opacity-100"
:"opacity-0"}
`}
>

Pripremamo meni...

</div>

</div>

</div>

)
}

<div className="flex items-center justify-between mb-6">

<div className="flex items-center gap-3">

<Monogram className="guest-header-mark" />

<h1 className="text-xl font-bold">
Sto {tableId}
</h1>

</div>


<button
onClick={()=>{ setAdded(null); setOpen(true); }}
className="
bg-gradient-to-r
from-violet-600
to-violet-600
px-5
py-3
rounded-2xl
font-bold
shadow-lg
"
>
 Korpa ({cart.reduce((sum, item) => sum + item.quantity, 0)})
</button>


</div>

<div className="guest-service">
  <button onClick={() => requestService("waiter")} disabled={calls.some(r => r.type === "waiter" && (r.sessionId || null) === (tableState.activeSessionId || null))}>Pozovi konobara</button>
</div>
{serviceMessage && <div className="cart-toast" role="status">{serviceMessage}</div>}
<GuestExtras tableId={tableId} tableState={tableState} menu={menu} cart={cart} onAdd={add}/>
<MenuCatalog items={menu} onAdd={add} availableToAdd={availableToAdd} />
{added && <div className="cart-toast" key={added.sequence} role="status" aria-live="polite">
  <div><strong>{added.warning ? (added.unknown ? "Dostupnost nije potvrđena" : "Nema dovoljno na stanju") : "Dodato u korpu"}</strong><span>{added.warning ? added.name + " — pitajte konobara za više informacija." : added.name}</span></div>
  {!added.warning && <button type="button" onClick={() => { setOpen(true); setAdded(null); }}>Otvori korpu</button>}
</div>}

{
open &&

<div className="
fixed
inset-0
bg-[#100e17]
z-50
p-5
flex
flex-col
">

<h2 className="text-2xl font-bold mb-5">
 Korpa
</h2>

<div className="
flex-1
overflow-y-auto
pb-5
">

{
cart.map(item => (

<div
key={item.id}
className="
bg-white/5
p-4
rounded-xl
mb-3
"
>

<div className="font-bold">
{item.name}
</div>

<div className="text-gray-400">
x{item.quantity}
</div>


<div className="text-violet-400 font-bold">
{item.price * item.quantity} din
</div>


<div className="flex gap-3 mt-3">

<button
onClick={()=>remove(item.id)}
className="bg-violet-500 px-4 py-2 rounded-xl"
>
−
</button>


<button
onClick={()=>add(item)}
className="bg-violet-500 text-black px-4 py-2 rounded-xl"
>
+
</button>

</div>


</div>

))

}

<div className="
border-t
border-white/10
mt-6
pt-5
">

<div className="
text-violet-400
font-bold
text-xl
mb-4
">
Ukupno: {total} din
</div>


<button
onClick={order}
className="
w-full
bg-violet-600
py-3
rounded-xl
font-bold
"
>
 Poruči
</button>

</div>
<button
onClick={()=>setOpen(false)}
className="mt-5 bg-violet-500 px-5 py-3 rounded-xl"
>
Zatvori
</button>

</div>

</div>

}
{
success && (

<div className="
fixed
inset-0
z-[100]
bg-[#100e17]/80
flex
items-center
justify-center
">

<div className="
bg-[#1b1624]
border
border-white/10
p-6
rounded-3xl
text-center
">

<div className="text-5xl mb-4">
Potvrđeno
</div>


<h2 className="
text-2xl
font-bold
">
Porudžbina primljena
</h2>


<p className="
text-gray-400
mt-2
">
Konobar dolazi uskoro
</p>


</div>

</div>

)
}
</main>

);

}
