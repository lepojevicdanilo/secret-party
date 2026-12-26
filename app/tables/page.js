"use client";

import { useEffect, useState } from "react";
import TableBoard from "@/components/TableBoard";
import { orderTotal, formatDin } from "@/lib/orderTotal";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { useRouter } from "next/navigation";

import {
  collection,
  doc,
  onSnapshot,
  setDoc,
  query,
  where
} from "firebase/firestore";


export default function TablesPage() {


  const router = useRouter();


  const tables = Array.from(
    {length:70},
    (_,i)=>i+1
  );


  const [tablesState,setTablesState]=useState({});
  const [orders,setOrders]=useState([]);

  const [selectedTable,setSelectedTable]=useState(null);
  const [reservationName,setReservationName]=useState("");



  // AUTH

  useEffect(()=>{

    return onAuthStateChanged(
      auth,
      user=>{

        if(!user){
          router.push("/login");
        }

      }
    );

  },[router]);




  // AKTIVNE PORUDZBINE

  useEffect(()=>{


    const q = collection(db, "orders");

    return onSnapshot(
      q,
      snap=>{

        setOrders(
          snap.docs.map(d=>({
            id:d.id,
            ...d.data()
          }))
        );

      }
    );


  },[]);





  // STOLOVI

  useEffect(()=>{


    return onSnapshot(
      collection(db,"tables"),
      snap=>{


        const data={};


        snap.forEach(d=>{

          data[d.id]=d.data();

        });


        setTablesState(data);


      }
    );


  },[]);





  const saveReservation=async()=>{


    if(!selectedTable)
      return;



    await setDoc(

      doc(
        db,
        "tables",
        String(selectedTable)
      ),

      {
        reservationName,
        occupied:true
      },

      {
        merge:true
      }

    );


    // AUTOMATSKI ZATVARA MENI

    setSelectedTable(null);


  };





  const clearReservation=async()=>{


    if(!selectedTable)
      return;



    await setDoc(

      doc(
        db,
        "tables",
        String(selectedTable)
      ),

      {
        reservationName:"",
        occupied:false
      },

      {
        merge:true
      }

    );


    setReservationName("");

  };







  const openTable=(table)=>{


    setSelectedTable(table);


    setReservationName(
      tablesState[table]?.reservationName || ""
    );


  };







  const selectedOrders =
    orders.filter(
      o=>
      Number(o.table)===Number(selectedTable)
    );






return (

<main className="
min-h-screen
bg-[#100e17]
text-white
p-4
">



<h1 className="
text-2xl
font-bold
mb-4
">

 Stolovi

</h1>





<TableBoard tables={tables} tablesState={tablesState} orders={orders} onSelect={openTable} />

{/* MODAL */}



{
selectedTable &&


<div className="
fixed
inset-0
bg-[#100e17]/70
flex
items-center
justify-center
z-50
">


<div className="
bg-[#1b1624]
rounded-xl
p-5
w-full
max-w-md
max-h-[90vh]
overflow-y-auto
">


<button

onClick={()=>{
setSelectedTable(null)
}}

className="
float-right
text-xl
"

>
Zatvori
</button>



<h2 className="
text-xl
font-bold
mb-4
">

Sto {selectedTable}

</h2>




<input

value={reservationName}

onChange={
e=>setReservationName(e.target.value)
}

placeholder="Ime rezervacije"

className="
w-full
p-3
rounded
bg-[#100e17]
mb-3
"

/>




<button

onClick={saveReservation}

className="
w-full
bg-violet-500
text-black
p-3
rounded
mb-2
"

>

 Sačuvaj rezervaciju

</button>





<button

onClick={clearReservation}

className="
w-full
bg-gray-600
p-3
rounded
mb-5
"

>

Obriši Očisti

</button>






<h3 className="
font-bold
mb-2
">

Porudžbine

</h3>



<div className="table-consumption"><span>Ukupno evidentirano</span><strong>{formatDin(selectedOrders.reduce((sum, order) => sum + orderTotal(order), 0))}</strong></div>
{
selectedOrders.length===0 ?


<p className="text-gray-400">
Nema porudžbina
</p>


:

selectedOrders.map(order=>(


<div

key={order.id}

className="
bg-[#100e17]
rounded
p-3
mb-3
"


>


<div className="text-xs mb-2">

Račun #{order.id.slice(0,6)}

</div>



{
order.items?.map(
(item,i)=>(


<div

key={i}

className="
flex
justify-between
"

>

<span>

{item.name}
×
{item.quantity}

</span>


<span>

{
item.price * item.quantity
}
 din

</span>


</div>


)

)

}




<div className="
border-t
border-white/20
mt-2
pt-2
font-bold
flex
justify-between
">

<span>
Ukupno
</span>

<span>
{formatDin(orderTotal(order))}
</span>


</div>


</div>


))


}



</div>


</div>


}



</main>

);


}