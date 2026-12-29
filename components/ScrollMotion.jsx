"use client";
import { useEffect } from "react";
export default function ScrollMotion(){
  useEffect(()=>{
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const els=[...document.querySelectorAll(".sp-home [data-reveal]")];
    let observer;
    function setup(){
      observer?.disconnect();
      if(media.matches || !("IntersectionObserver" in window)){els.forEach(el=>el.classList.remove("reveal-pending"));return;}
      observer=new IntersectionObserver(entries=>entries.forEach(e=>{
        if(e.isIntersecting){e.target.classList.remove("reveal-pending");observer.unobserve(e.target);}
      }),{threshold:.08});
      els.forEach(el=>{if(el.getBoundingClientRect().top>innerHeight){el.classList.add("reveal-pending");observer.observe(el);}});
    }
    setup();media.addEventListener("change",setup);
    return()=>{observer?.disconnect();media.removeEventListener("change",setup);els.forEach(el=>el.classList.remove("reveal-pending"));};
  },[]);return null;
}
