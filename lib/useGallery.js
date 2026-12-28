"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { collection, getDocs, limit, orderBy, query, startAfter } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function useGallery({ enabled = true, publishedOnly = true, size = 24 } = {}) {
  const [photos,setPhotos] = useState([]);
  const [loading,setLoading] = useState(false);
  const [more,setMore] = useState(false);
  const [error,setError] = useState("");
  const [version,setVersion] = useState(0);
  const cursor = useRef(null);
  const generation = useRef(0);
  const busy = useRef(false);
  const fetchPage = useCallback(async (reset = false) => {
    if (!enabled || (!reset && busy.current)) return;
    const token = reset ? ++generation.current : generation.current;
    busy.current = true; setLoading(true); setError("");
    try {
      const parts = [orderBy("createdAt","desc")];
      if (!reset && cursor.current) parts.push(startAfter(cursor.current));
      parts.push(limit(size));
      const snap = await getDocs(query(collection(db,"clubGallery"),...parts));
      if (token !== generation.current) return;
      const batch = snap.docs.map(d=>({...d.data(),id:d.id})).filter(p=>!publishedOnly || p.published);
      cursor.current = snap.docs[snap.docs.length-1] || null;
      setPhotos(old=>reset ? batch : [...old,...batch.filter(p=>!old.some(x=>x.id===p.id))]);
      setMore(snap.size === size);
    } catch (err) {
      if (token === generation.current) setError(err.code || "Učitavanje nije uspelo.");
    } finally {
      if (token === generation.current) { busy.current=false; setLoading(false); }
    }
  },[enabled,publishedOnly,size]);
  useEffect(()=>{
    if (enabled) { cursor.current=null; fetchPage(true); }
    else { generation.current++; busy.current=false; }
    return ()=>{generation.current++;};
  },[enabled,fetchPage,version]);
  const refresh = useCallback(()=>setVersion(v=>v+1),[]);
  return { photos, loading, more, error, loadMore:()=>fetchPage(false), refresh };
}
