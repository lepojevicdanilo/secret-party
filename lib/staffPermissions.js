export const modules = ["tables","orders","requests","inventory","reservations","analytics","content"];
export const defaults = { tables:true, orders:true, requests:true };
export const moduleLabels = {tables:"Stolovi",orders:"Porudžbine",requests:"Pozivi",inventory:"Inventar",reservations:"Rezervacije",analytics:"Analitika",content:"Sadržaj"};
export function permissionsFor(profile) {
  if(profile?.role==="admin" && profile.active!==false) return Object.fromEntries(modules.map(k=>[k,true]));
  if(profile?.role!=="waiter" || profile.active===false) return {};
  return {...defaults,...Object.fromEntries(modules.filter(k=>typeof profile.permissions?.[k]==="boolean").map(k=>[k,profile.permissions[k]]))};
}
export function moduleForPath(path) {
  if(path==="/service") return "tables";
  if(path==="/admin/analytics") return "analytics";
  if(path==="/admin/reservations") return "reservations";
  if(path==="/admin/manage") return "content";
  if(path==="/inventory") return "inventory";
  return null;
}
