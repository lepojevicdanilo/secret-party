const paths = {
  arrow: <><path d="M5 12h14M13 6l6 6-6 6"/></>,
  diagonal: <><path d="M6 18 18 6M8 6h10v10"/></>,
  glass: <><path d="M5 4h14l-7 9-7-9ZM12 13v7M8 20h8"/></>,
  pulse: <><path d="M2 12h5l3-8 4 16 3-8h5"/></>,
  image: <><rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8" cy="9" r="1.5"/><path d="m4 17 5-5 4 4 3-3 5 5"/></>,
  table: <><rect x="3" y="4" width="18" height="13" rx="3"/><path d="M7 17v4m10-4v4"/></>,
  menu: <><path d="M4 8h16M4 16h16"/></>,
  user: <><circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 3-7 8-7s8 2 8 7"/></>,
  down: <><path d="m6 9 6 6 6-6"/></>
};
export default function DesignIcon({name, size=20, className=""}) {
  return <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}
