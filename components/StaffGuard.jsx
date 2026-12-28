"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import { auth } from "@/lib/firebase";
export default function StaffGuard({ children }) {
  const router = useRouter();
  const [ready, setReady] = useState(false);
  useEffect(() => onAuthStateChanged(auth, user => {
    if (user) setReady(true); else { setReady(false); router.replace("/login"); }
  }), [router]);
  return ready ? children : <p className="board-hint">Učitavanje…</p>;
}
