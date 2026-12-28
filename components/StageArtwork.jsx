export default function StageArtwork() {
  return <svg className="stage-art" viewBox="0 0 600 440" fill="none" aria-hidden="true">
    <defs>
      <radialGradient id="stageAura"><stop stopColor="#c65cff" stopOpacity=".75"/><stop offset="1" stopColor="#7130ad" stopOpacity="0"/></radialGradient>
      <linearGradient id="beamL" x2=".8" y2="1"><stop stopColor="#dc98ff" stopOpacity=".65"/><stop offset="1" stopColor="#9c4aff" stopOpacity="0"/></linearGradient>
      <linearGradient id="beamR" x2=".2" y2="1"><stop stopColor="#8ce9ff" stopOpacity=".65"/><stop offset="1" stopColor="#4c75ff" stopOpacity="0"/></linearGradient>
      <linearGradient id="ring" x2="1" y2="1"><stop stopColor="#f3c2ff"/><stop offset=".48" stopColor="#a963fa"/><stop offset="1" stopColor="#72e0ee"/></linearGradient>
    </defs>
    <ellipse cx="310" cy="223" rx="275" ry="195" fill="url(#stageAura)"/>
    <g className="stage-beams"><path d="M38 20L235 382 352 350Z" fill="url(#beamL)"/><path d="M552 18L255 350 383 384Z" fill="url(#beamR)"/></g>
    <g stroke="url(#ring)">
      <ellipse cx="302" cy="350" rx="235" ry="48" strokeWidth="2" opacity=".5"/>
      <ellipse cx="302" cy="350" rx="190" ry="33" strokeWidth="3" opacity=".8"/>
      <ellipse cx="302" cy="350" rx="145" ry="22" opacity=".65"/>
      <g className="stage-rings">
        <ellipse cx="302" cy="205" rx="137" ry="137" strokeWidth="2" opacity=".55"/>
        <ellipse cx="302" cy="205" rx="155" ry="72" transform="rotate(-32 302 205)" strokeWidth="3"/>
        <ellipse cx="302" cy="205" rx="165" ry="81" transform="rotate(37 302 205)" opacity=".7"/>
      </g>
    </g>
    <circle cx="302" cy="205" r="99" fill="#24132f" fillOpacity=".8" stroke="url(#ring)" strokeWidth="2"/>
    <path d="M316 154c-28-13-59 5-55 28 3 18 26 25 42 34 15 9 17 21 5 31-15 12-40 8-55-5" stroke="#f4d9ff" strokeWidth="9" strokeLinecap="round"/>
    <g fill="#eac6ff"><circle cx="38" cy="20" r="5"/><circle cx="552" cy="18" r="5"/><circle cx="133" cy="116" r="3"/><circle cx="471" cy="264" r="4"/></g>
    <g stroke="#f4d9ff" opacity=".8"><path d="M110 234v16m-8-8h16M481 102v20m-10-10h20M202 52v12m-6-6h12"/></g>
  </svg>;
}
