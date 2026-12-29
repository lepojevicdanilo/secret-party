"use client";
import { formatDin } from "@/lib/orderTotal";
import DesignIcon from "@/components/DesignIcon";
export default function LiveActivityChart({orders,now}){
  const end=now || 0,step=10*60*1000;
  const bins=Array.from({length:6},(_,i)=>{
    const start=end-(6-i)*step;
    const count=end ? orders.filter(o=>Number(o.time)>=start && Number(o.time)<start+step).length : 0;
    return {start,count};
  });
  const max=Math.max(1,...bins.map(b=>b.count));
  return <section className="activity-panel">
    <div className="activity-heading"><div><p className="board-eyebrow">Aktivnost uživo</p><h2>Ritam porudžbina</h2></div>
      <span><DesignIcon name="pulse" size={17}/> Poslednjih 60 min</span></div>
    <div className="activity-chart" role="img" aria-label={"Porudžbine u poslednjih 60 minuta: "+bins.map(b=>b.count).join(", ")}>
      {bins.map((b,i)=><div className="activity-column" key={i} title={b.count+" porudžbina"}>
        <strong>{b.count}</strong><i style={{height:Math.max(3,b.count/max*100)+"%"}}/><small>{end ? new Date(b.start).toLocaleTimeString("sr-RS",{hour:"2-digit",minute:"2-digit",hour12:false}) : "—"}</small>
      </div>)}
    </div>
  </section>;
}
