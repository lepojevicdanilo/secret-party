"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useStaff } from "@/lib/useStaff";

export default function StaffGuard({children, service=false}) {
  const {loading,user,profile}=useStaff();
  const router=useRouter(), path=usePathname();
  const allowed=profile?.active!==false && (profile?.role==="admin" ||
    (profile?.role==="waiter" && service));
  useEffect(()=>{
    if(loading)return;
    if(!user)router.replace("/login");
    else if(!allowed && profile?.role==="waiter" && profile.active!==false && path!=="/service")router.replace("/service");
  },[loading,user,profile,allowed,path,router]);
  if(loading)return <p className="board-hint">Učitavanje…</p>;
  if(!allowed)return <p role="alert">Pristup nije dozvoljen.</p>;
  return children;
}
