"use client";
import { useEffect } from "react";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
export default function ClubTheme() {
  useEffect(() => onSnapshot(doc(db,"clubSettings","public"), snap => {
    document.documentElement.dataset.clubTheme = ["violet","gold","teal"].includes(snap.data()?.theme) ? snap.data().theme : "violet";
  }, () => {}), []);
  return null;
}
