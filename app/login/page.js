"use client";

import Link from "next/link";
import { useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { auth, db } from "../../lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { useRouter } from "next/navigation";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  async function login() {
    try {
      const credential=await signInWithEmailAndPassword(auth, email, password);
      const profile=(await getDoc(doc(db,"users",credential.user.uid))).data();
      if(!profile || profile.active===false || !["admin","waiter"].includes(profile.role)){await signOut(auth);throw Error("Access denied");}
      router.push(profile.role==="admin"?"/admin":"/service");
    } catch (err) {
      alert("Pogrešan login");
    }
  }


  return (
    <main className="sp-login-page">
      <section className="sp-login-card">
        <Link href="/">Secret Party</Link>
        <h1>Prijava osoblja</h1>
        <p>Prijavite se za pristup klupskim stranicama.</p>
        <label htmlFor="email">Email</label>
        <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label htmlFor="password">Lozinka</label>
        <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
        <button type="button" onClick={login}>Prijavi se</button>
      </section>
    </main>
  );
}
