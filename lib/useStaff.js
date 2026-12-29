"use client";
import { useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";
export function useStaff() {
  const [state,setState]=useState({loading:true,user:null,profile:null});
  useEffect(()=>{
    let stop=()=>{};
    const unsub=onAuthStateChanged(auth,user=>{
      stop();
      if(!user){setState({loading:false,user:null,profile:null});return;}
      setState({loading:true,user,profile:null});
      stop=onSnapshot(doc(db,"users",user.uid),snap=>setState({loading:false,user,profile:snap.data()||null}),
        ()=>setState({loading:false,user,profile:null}));
    });
    return()=>{unsub();stop();};
  },[]);
  return state;
}
export async function staffFetch(url,body) {
  const token=await auth.currentUser?.getIdToken();
  if(!token) throw Error("Prijavite se.");
  const res=await fetch(url,{method:body?"POST":"GET",headers:{Authorization:"Bearer "+token,...(body?{"Content-Type":"application/json"}:{})},...(body?{body:JSON.stringify(body)}:{})});
  const data=await res.json();
  if(!res.ok) throw Error(data.error || "Greška servera.");
  return data;
}
