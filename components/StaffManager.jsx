"use client";
import { useEffect, useState } from "react";
import { collection, onSnapshot } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, db } from "@/lib/firebase";
import { staffFetch } from "@/lib/useStaff";
import { modules, defaults, moduleLabels } from "@/lib/staffPermissions";

export default function StaffManager() {
  const [users,setUsers]=useState([]),[tables,setTables]=useState({});
  const [chosen,setChosen]=useState(""),[selected,setSelected]=useState([]),[filter,setFilter]=useState("all"),[search,setSearch]=useState("");
  const [editing,setEditing]=useState(null),[message,setMessage]=useState(""),[busy,setBusy]=useState(false);
  async function reload(){const data=await staffFetch("/api/staff");setUsers(data.users);}
  useEffect(()=>{staffFetch("/api/staff").then(d=>setUsers(d.users)).catch(e=>setMessage(e.message));return onSnapshot(collection(db,"tables"),s=>setTables(Object.fromEntries(s.docs.map(d=>[d.id,d.data()]))));},[]);
  async function run(fn){setBusy(true);setMessage("");try{await fn();await reload();setMessage("Promena je sačuvana.");}catch(e){setMessage(e.message);}finally{setBusy(false);}}
  function change(uid) {
    if(!selected.length || !window.confirm("Potvrditi promenu dodele za "+selected.length+" stolova?"))return;
    run(async()=>{await staffFetch("/api/staff",{action:"assign",uid,tables:selected});setSelected([]);});
  }
  function toggle(id){setSelected(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  const ids=Array.from({length:70},(_,i)=>String(i+1));
  const visible=ids.filter(id=>(!search || id.includes(search.trim()) || String(tables[id]?.name||"").toLowerCase().includes(search.toLowerCase())) &&
    (filter==="all" || (filter==="free" ? !tables[id]?.assignedToUid : tables[id]?.assignedToUid===filter)));
  const free=ids.filter(id=>!tables[id]?.assignedToUid).length;
  function edit(user){setEditing(user?{...user,permissions:{...user.permissions}}:{name:"",email:"",password:"",active:true,permissions:{...defaults}});}
  async function save(e){e.preventDefault();await run(async()=>{
    await staffFetch("/api/staff",{action:editing.uid?"update":"create",...editing});setEditing(null);
  });}
  return <main className="operations-page"><p className="board-eyebrow">Administracija</p><h1>Konobari</h1>
    {message && <p role="status">{message}</p>}
    <div className="ops-cards">{[["Stolovi",70],["Dodeljeni",70-free],["Nedodeljeni",free],["Aktivni konobari",users.filter(u=>u.active).length]].map(([k,v])=><article className="ops-card" key={k}><p>{k}</p><strong>{v}</strong></article>)}</div>
    <button className="staff-button" onClick={()=>edit(null)}>Dodaj konobara</button>
    <div className="ops-cards">{users.map(u=><article className="ops-card" key={u.uid}><h3>{u.name || u.email}</h3><p>{u.email} · {u.active?"Aktivan":"Neaktivan"}</p>
      <p>Stolovi: {ids.filter(id=>tables[id]?.assignedToUid===u.uid).join(", ") || "—"}</p>
      <div className="ops-actions"><button onClick={()=>{setChosen(u.uid);setFilter(u.uid);setSelected([]);}}>Upravljaj stolovima</button>
        <button onClick={()=>edit(u)}>Izmeni</button>
        <button disabled={busy} onClick={()=>run(()=>sendPasswordResetEmail(auth,u.email))}>Reset lozinke</button>
        <button disabled={busy} onClick={()=>window.confirm("Resetovati dozvole i ukloniti dodele?") && run(()=>staffFetch("/api/staff",{action:"reset",uid:u.uid}))}>Reset pristupa</button>
        <button className="delete-action" disabled={busy} onClick={()=>window.confirm("Trajno obrisati nalog konobara?") && run(()=>staffFetch("/api/staff",{action:"delete",uid:u.uid}))}>Obriši</button></div>
    </article>)}</div>
    <section className="ops-card"><h2>Raspodela stolova</h2>
      <div className="ops-controls"><label>Konobar<select value={chosen} onChange={e=>setChosen(e.target.value)}><option value="">Izaberi konobara</option>{users.filter(u=>u.active).map(u=><option key={u.uid} value={u.uid}>{u.name || u.email}</option>)}</select></label>
        <label>Filter<select value={filter} onChange={e=>setFilter(e.target.value)}><option value="all">Svi</option><option value="free">Nedodeljeni</option>{users.map(u=><option key={u.uid} value={u.uid}>{u.email}</option>)}</select></label>
        <label>Pretraga<input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Broj ili naziv"/></label></div>
      <div className="ops-actions"><button onClick={()=>setSelected(ids.filter(id=>!tables[id]?.assignedToUid))}>Označi nedodeljene</button>
        <button onClick={()=>setSelected([])}>Poništi izbor</button>
        <button disabled={busy||!chosen||!selected.length} onClick={()=>change(chosen)}>Dodeli označene</button>
        <button disabled={busy||!selected.length} onClick={()=>change("")}>Ukloni dodelu</button></div>
      <div className="staff-table-grid">{visible.map(id=><label key={id} className={selected.includes(id)?"selected":""}>
        <input type="checkbox" checked={selected.includes(id)} onChange={()=>toggle(id)}/><b>Sto {id}</b><small>{users.find(u=>u.uid===tables[id]?.assignedToUid)?.email || "Nedodeljen"}</small></label>)}</div>
    </section>
    {editing && <div className="ops-overlay"><form className="ops-dialog studio-form" onSubmit={save}><h2>{editing.uid?"Izmeni konobara":"Novi konobar"}</h2>
      {["name","email",...(!editing.uid?["password"]:[])].map(k=><label key={k}>{{name:"Ime",email:"Email",password:"Početna lozinka"}[k]}
        <input required type={k==="password"?"password":k==="email"?"email":"text"} minLength={k==="password"?6:undefined} value={editing[k]||""} onChange={e=>setEditing({...editing,[k]:e.target.value})}/></label>)}
      <label><input type="checkbox" checked={editing.active} onChange={e=>setEditing({...editing,active:e.target.checked})}/> Aktivan nalog</label>
      {modules.map(k=><label key={k}><input type="checkbox" checked={Boolean(editing.permissions?.[k])} onChange={e=>setEditing({...editing,permissions:{...editing.permissions,[k]:e.target.checked}})}/> {moduleLabels[k]}</label>)}
      <button disabled={busy}>Sačuvaj</button><button type="button" onClick={()=>setEditing(null)}>Otkaži</button>
    </form></div>}
  </main>;
}
