"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { collection, getDocs, limit, orderBy, query, startAfter, where } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function useGallery({ enabled = true, publishedOnly = true, size = 24, album = "" } = {}) {
  const [photos,setPhotos] = useState([]);
  const [loading,setLoading] = useState(false);
  const [more,setMore] = useState(false);
  const [error,setError] = useState("");
  const [version,setVersion] = useState(0);
  const cursor = useRef(null), generation = useRef(0), busy = useRef(false);
  const fetchPage = useCallback(async (reset = false) => {
    if (!enabled || (!reset && busy.current)) return;
    const token = reset ? ++generation.current : generation.current;
    busy.current = true; setLoading(true); setError("");
    try {
      const parts = album ? [where("title","==",album)] : [orderBy("createdAt","desc")];
      if (!reset && cursor.current) parts.push(startAfter(cursor.current));
      parts.push(limit(size));
      const snap = await getDocs(query(collection(db,"clubGallery"),...parts));
      if (token !== generation.current) return;
      const batch = snap.docs.map(d=>({...d.data(),id:d.id})).filter(p=>!publishedOnly || p.published);
      if(album) batch.sort((a,b)=>(b.createdAt||0)-(a.createdAt||0));
      cursor.current = snap.docs[snap.docs.length-1] || null;
      setPhotos(old=>reset ? batch : [...old,...batch.filter(p=>!old.some(x=>x.id===p.id))]);
      setMore(snap.size === size);
    } catch (err) {
      if (token === generation.current) setError(err.code || "Učitavanje nije uspelo.");
    } finally {
      if (token === generation.current) { busy.current=false; setLoading(false); }
    }
  },[enabled,publishedOnly,size,album]);
  useEffect(()=>{
    if (enabled) { cursor.current=null; setPhotos([]); setMore(false); fetchPage(true); }
    else { generation.current++; busy.current=false; }
    return ()=>{generation.current++;};
  },[enabled,fetchPage,version]);
  const refresh = useCallback(()=>setVersion(v=>v+1),[]);
  const removeLocal = useCallback(ids=>{
    const removed=new Set(ids);setPhotos(old=>old.filter(p=>!removed.has(p.id)));
  },[]);
  return { photos, loading, more, error, loadMore:()=>fetchPage(false), refresh, removeLocal };
}
