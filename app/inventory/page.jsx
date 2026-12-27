"use client";
import { StockAlerts } from "@/components/StockAlerts";
import { availableServings, isBottleStock } from "@/lib/stockUnits";

import {useEffect,useState} from "react";

import {
collection,
onSnapshot,
doc,
setDoc,
updateDoc,
getDocs,
deleteDoc,
increment
} from "firebase/firestore";

import {db} from "@/lib/firebase";


export default function Inventory(){


const [items,setItems]=useState([]);

const [search,setSearch]=useState("");

const [modal,setModal]=useState(false);

const [editId,setEditId]=useState(null);



const empty={
name:"",
category:"",
price:"",
quantity:0, bottleMl:"", servingMl:"", lowStockThreshold:5
};


const [form,setForm]=useState(empty);





// LIVE INVENTORY

useEffect(()=>{


return onSnapshot(

collection(db,"inventory"),

snap=>{


setItems(

snap.docs.map(d=>({

id:d.id,
...d.data()

}))

);


}

);


},[]);






// PREBACI CEO MENI U INVENTORY


const syncMenu=async()=>{


const snap =
await getDocs(
collection(db,"menu")
);



const existingInventory = await getDocs(collection(db, "inventory"));
const existingIds = new Set(existingInventory.docs.map(entry => entry.id));
for(const item of snap.docs){


const data=item.data();



await setDoc(

doc(
db,
"inventory",
item.id
),

{

menuId:item.id,

name:data.name,

category:data.category,

price:data.price,

...(existingIds.has(item.id) ? {} : { quantity: 0 })

},

{
merge:true
}

);


}


alert("Meni ubačen u inventory");


};








// NOVO


const openNew=()=>{


setEditId(null);

setForm(empty);

setModal(true);


};







// IZMENA


const openEdit=(item)=>{


setEditId(item.id);


setForm({

name:item.name,
category:item.category,
price:item.price,
quantity:item.quantity, bottleMl:item.bottleMl ?? "", servingMl:item.servingMl ?? "", lowStockThreshold:item.lowStockThreshold ?? 5

});


setModal(true);


};







// SAVE


const save=async()=>{


if ((Number(form.bottleMl) > 0) !== (Number(form.servingMl) > 0) || Number(form.servingMl) > Number(form.bottleMl)) { alert("Unesite ispravnu zapreminu flaše i doze."); return; }
if (!Number.isFinite(Number(form.quantity)) || Number(form.quantity) < 0) { alert("Unesite ispravnu količinu."); return; }
if(!form.name)
return;



let id=editId;



if(!id){

id=
form.name
.toLowerCase()
.replaceAll(" ","_");

}



await setDoc(

doc(
db,
"inventory",
id
),

{

name:form.name,

category:form.category,

price:Number(form.price),

quantity:Number(form.quantity), bottleMl:Number(form.bottleMl) || 0, servingMl:Number(form.servingMl) || 0, lowStockThreshold:Math.max(0, Number(form.lowStockThreshold) || 0)

},

{
merge:true
}

);



setModal(false);


};








// BRISANJE


const remove=async(id)=>{


if(!confirm("Obrisati proizvod?"))
return;


await deleteDoc(

doc(
db,
"inventory",
id
)

);


};







// DODAVANJE KOLICINE


const addQuantity=async(id,value)=>{


await updateDoc(

doc(
db,
"inventory",
id
),

{

quantity:
increment(value)

}

);


};









return (

<main className="
bg-[#100e17]
min-h-screen
text-white
p-5
">



<div className="
flex
justify-between
items-center
mb-5
">


<h1 className="
text-3xl
font-bold
">

 Inventory

</h1>



<div className="flex gap-2">


<button

onClick={syncMenu}

className="
bg-violet-600
px-3
py-2
rounded
"

>

 Meni

</button>




<button

onClick={openNew}

className="
bg-violet-500
text-black
px-3
py-2
rounded
"

>

 Dodaj

</button>


</div>


</div>






<StockAlerts items={items} />
<input

placeholder="Pretraga..."

value={search}

onChange={
e=>setSearch(e.target.value)
}

className="
w-full
bg-[#1b1624]
p-3
rounded
mb-5
"

/>







<div className="
grid
gap-3
">


{

items

.filter(i=>

i.name
?.toLowerCase()
.includes(
search.toLowerCase()
)

)

.map(item=>(


<div

key={item.id}

className="
bg-[#1b1624]
border
border-white/10
rounded-xl
p-4
"


>


<div className="
flex
justify-between
">


<div>


<h2 className="font-bold text-lg">

{item.name}

</h2>


<p className="text-gray-400">

{item.category}

</p>


<p className="text-violet-400">

{item.price} din

</p>


</div>



<div className="text-xl">

{Number(item.quantity).toLocaleString("sr-RS", {maximumFractionDigits: 3})} {isBottleStock(item) ? "flaša" : "kom"}
{isBottleStock(item) && <p className="text-sm text-violet-300">{availableServings(item)} doza</p>}

</div>


</div>







<div className="
flex
gap-2
mt-4
flex-wrap
">


<button

onClick={()=>addQuantity(item.id,isBottleStock(item) ? 1 : 10)}

className="
bg-violet-600
px-3
py-2
rounded
"

>{isBottleStock(item) ? "+1 flaša" : "+10"}</button>


<button

onClick={()=>addQuantity(item.id,isBottleStock(item) ? 0.25 : 50)}

className="
bg-violet-700
px-3
py-2
rounded
"

>{isBottleStock(item) ? "+0,25 flaše" : "+50"}</button>


<button

onClick={()=>addQuantity(item.id,isBottleStock(item) ? 0.5 : 100)}

className="
bg-violet-800
px-3
py-2
rounded
"

>{isBottleStock(item) ? "+0,5 flaše" : "+100"}</button>



<button

onClick={()=>openEdit(item)}

className="
bg-violet-500
px-3
py-2
rounded
"

>

Uredi

</button>



<button

onClick={()=>remove(item.id)}

className="
bg-violet-600
px-3
py-2
rounded
"

>

Obriši

</button>



</div>




</div>


))


}



</div>









{
modal &&


<div className="
fixed
inset-0
bg-[#100e17]/70
z-50
flex
items-center
justify-center
">


<div className="
bg-[#1b1624]
rounded-xl
p-5
w-full
max-w-md
relative
">


<button

onClick={()=>setModal(false)}

className="
absolute
right-3
top-3
text-2xl
"

>

Zatvori

</button>



<h2 className="
text-xl
font-bold
mb-4
">

{editId?"Izmeni":"Dodaj"}

</h2>




<input
placeholder="Naziv"
value={form.name}
onChange={e=>setForm({...form,name:e.target.value})}
className="w-full bg-[#100e17] p-3 rounded mb-2"
/>



<input
placeholder="Kategorija"
value={form.category}
onChange={e=>setForm({...form,category:e.target.value})}
className="w-full bg-[#100e17] p-3 rounded mb-2"
/>




<input
placeholder="Cena"
type="number"
value={form.price}
onChange={e=>setForm({...form,price:e.target.value})}
className="w-full bg-[#100e17] p-3 rounded mb-2"
/>



<label className="stock-field">Količina (komada ili ekvivalent flaša)<input type="number" min="0" step="any" value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})} /></label>
<label className="stock-field">Zapremina flaše (ml, opciono)<input type="number" min="0" step="any" placeholder="npr. 700" value={form.bottleMl ?? ""} onChange={e=>setForm({...form,bottleMl:e.target.value})} /></label>
<label className="stock-field">Veličina doze (ml, opciono)<input type="number" min="0" step="any" placeholder="npr. 40" value={form.servingMl ?? ""} onChange={e=>setForm({...form,servingMl:e.target.value})} /></label>
<label className="stock-field">Upozorenje na ovom broju doza ili komada<input type="number" min="0" step="1" value={form.lowStockThreshold ?? 5} onChange={e=>setForm({...form,lowStockThreshold:e.target.value})} /></label>
<p className="stock-field-hint">Za otvorenu flašu od 700 ml sa 350 ml upiši 0,5 flaše. Za pića na komad ostavi zapreminu i dozu prazne.</p>



<button

onClick={save}

className="
bg-violet-500
text-black
w-full
p-3
rounded
"

>

 Sačuvaj

</button>



</div>


</div>


}



</main>

);


}