"use client";
const hours = Array.from({length:24},(_,i)=>String(i).padStart(2,"0"));
const minutes = Array.from({length:60},(_,i)=>String(i).padStart(2,"0"));
export default function TimeSelect({ value = "", onChange, required = false, label = "Vreme" }) {
  const [hour = "", minute = ""] = value.split(":");
  function change(h,m) {
    if (!h && !m) onChange("");
    else onChange((h || "00") + ":" + (m || "00"));
  }
  return <fieldset className="time-select"><legend>{label} (24h)</legend><div>
    <select aria-label={label + " · sati"} required={required} value={hour} onChange={e=>change(e.target.value,minute)}>
      <option value="">Sat</option>{hours.map(h=><option key={h} value={h}>{h}</option>)}
    </select><span>:</span>
    <select aria-label={label + " · minuti"} required={required} value={minute} onChange={e=>change(hour,e.target.value)}>
      <option value="">Min</option>{minutes.map(m=><option key={m} value={m}>{m}</option>)}
    </select>
  </div></fieldset>;
}
