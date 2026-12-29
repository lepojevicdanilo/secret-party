"use client";
import { useEffect, useRef, useState } from "react";
const scenes=[
  {name:"Neon",color:"196,255,72",second:"170,105,255"},
  {name:"Aurora",color:"66,230,219",second:"255,85,174"},
  {name:"Ametist",color:"191,133,255",second:"90,138,255"}
];
export default function NightScene() {
  const canvas=useRef(null), [scene,setScene]=useState(0);
  useEffect(()=>{
    const el=canvas.current, hero=el?.closest(".cinema-hero");
    if(!el || !hero)return;
    hero.dataset.scene=String(scene);
    const ctx=el.getContext("2d"), reduce=matchMedia("(prefers-reduced-motion: reduce)");
    if(!ctx)return;
    let width=0,height=0,frame=0,raf=0,last=0,visible=true,px=0,py=0,tx=0,ty=0;
    const stars=Array.from({length:85},(_,i)=>({x:((i*73.371)%100)/100,y:((i*39.117)%100)/100,z:0.3+((i*17)%70)/100}));
    function resize(){
      const r=hero.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.5);
      width=r.width;height=r.height;el.width=width*dpr;el.height=height*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
      if(reduce.matches)draw(0);
    }
    function draw(time){
      if(!width || !height)return;
      ctx.clearRect(0,0,width,height);
      px+=(tx-px)*.045;py+=(ty-py)*.045;
      const t=time*.00035, palette=scenes[scene];
      // Soft light shafts with feathered edges and fading ends.
      for(let i=0;i<4;i++){
        const x=width*(.52+i*.15)+Math.sin(t*.8+i)*width*.05;
        const length=height*.88, spread=Math.min(width*.13,150);
        ctx.save();ctx.translate(x,0);ctx.rotate(.27+Math.sin(t*.5+i)*.08);
        const glow=ctx.createLinearGradient(-spread,0,spread,0);
        glow.addColorStop(0,"rgba("+palette.second+",0)");
        glow.addColorStop(.35,"rgba("+palette.second+",0.025)");
        glow.addColorStop(.5,"rgba("+palette.second+",0.12)");
        glow.addColorStop(.65,"rgba("+palette.second+",0.025)");
        glow.addColorStop(1,"rgba("+palette.second+",0)");
        ctx.fillStyle=glow;
        for(let j=0;j<16;j++){
          const y=length*j/16,h=length/16+1,w=spread*(.08+.92*(j+1)/16);
          ctx.globalAlpha=1-j/16;ctx.fillRect(-w,y,w*2,h);
        }
        ctx.restore();
      }
      for(const s of stars){
        const x=s.x*width+Math.sin(t*2+s.y*12)*12*s.z+px*22*s.z;
        const y=((s.y*height-time*.008*s.z)%height+height)%height+py*14*s.z;
        const alpha=(.18+.2*Math.sin(t*3+s.x*15))*s.z;
        ctx.fillStyle="rgba("+palette.color+","+Math.max(.04,alpha)+")";
        ctx.beginPath();ctx.arc(x,y,1+s.z*1.4,0,Math.PI*2);ctx.fill();
      }
      hero.style.setProperty("--parallax-x",(px*13).toFixed(2)+"px");
      hero.style.setProperty("--parallax-y",(py*10).toFixed(2)+"px");
      frame++;
    }
    function tick(time){raf=0;if(!visible || document.hidden || reduce.matches)return;
      if(time-last>30){draw(time);last=time;}raf=requestAnimationFrame(tick);}
    function resume(){if(!raf && !reduce.matches && visible && !document.hidden)raf=requestAnimationFrame(tick);}
    function stop(){cancelAnimationFrame(raf);raf=0;}
    function move(e){const r=hero.getBoundingClientRect();tx=(e.clientX-r.left)/r.width-.5;ty=(e.clientY-r.top)/r.height-.5;}
    function leave(){tx=0;ty=0;}
    function visibility(){stop();resume();if(reduce.matches)draw(0);}
    const observer=new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)resume();else stop();});
    const ro=new ResizeObserver(resize);ro.observe(hero);observer.observe(hero);
    hero.addEventListener("pointermove",move);hero.addEventListener("pointerleave",leave);
    document.addEventListener("visibilitychange",visibility);reduce.addEventListener("change",visibility);
    resize();resume();
    return()=>{stop();ro.disconnect();observer.disconnect();hero.removeEventListener("pointermove",move);hero.removeEventListener("pointerleave",leave);document.removeEventListener("visibilitychange",visibility);reduce.removeEventListener("change",visibility);};
  },[scene]);
  return <>
    <div className="cinema-art" aria-hidden="true"/>
    <canvas ref={canvas} className="cinema-particles" aria-hidden="true"/>
    <div className="scene-switch" aria-label="Ambijent početne stranice">
      {scenes.map((s,i)=><button key={s.name} type="button" aria-pressed={scene===i} onClick={()=>setScene(i)}><i style={{background:"rgb("+s.color+")"}}/>{s.name}</button>)}
    </div>
  </>;
}
