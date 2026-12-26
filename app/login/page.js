"use client";

import { useState } from "react";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "../../lib/firebase";
import { useRouter } from "next/navigation";

export default function Login() {

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const router = useRouter();

  async function login() {
    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/admin");
    } catch (err) {
      alert("Pogrešan login");
    }
  }


  return (
    <main className="sp-login-page">
      <section className="sp-login-card">
        <a href="/">Secret Party</a>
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
