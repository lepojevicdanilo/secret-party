"use client";
import Link from "next/link";
import { useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import Monogram from "@/components/Monogram";
export default function Login() {
  const [email,setEmail]=useState(""), [password,setPassword]=useState("");
  const [error,setError]=useState(""), [busy,setBusy]=useState(false);
  const router=useRouter();
  async function login(e) {
    e.preventDefault();
    if(busy)return;
    setBusy(true);setError("");
    try {
      const credential=await signInWithEmailAndPassword(auth,email.trim(),password);
      const profile=(await getDoc(doc(db,"users",credential.user.uid))).data();
      if(!profile || profile.active===false || !["admin","waiter"].includes(profile.role)) {await signOut(auth);throw Error("Access denied");}
      router.push(profile.role==="admin"?"/admin":"/service");
    } catch {setError("Prijava nije uspela. Proverite podatke ili kontaktirajte administratora.");}
    finally {setBusy(false);}
  }
  return <main className="sp-login-page"><form className="sp-login-card" onSubmit={login}>
    <Link href="/" className="login-brand"><Monogram className="sp-mark"/> Secret Party</Link>
    <p className="board-eyebrow">Pristup osoblju</p><h1>Prijava</h1>
    <p>Prijavite se za pristup klupskim stranicama.</p>
    <label htmlFor="email">Email</label><input id="email" type="email" autoComplete="username" required value={email} onChange={e=>setEmail(e.target.value)}/>
    <label htmlFor="password">Lozinka</label><input id="password" type="password" autoComplete="current-password" required value={password} onChange={e=>setPassword(e.target.value)}/>
    {error && <p role="alert">{error}</p>}
    <button disabled={busy}>{busy?"Prijavljivanje…":"Prijavi se"}</button>
  </form></main>;
}
