export function encodeNightReport(report) {
  const result={...report};
  for(const key of ["topTables","topDrinks","waiters"]) {
    if(Array.isArray(report[key]))result[key]=report[key].map(row=>({
      label:String(Array.isArray(row)?row[0]:row.label),
      value:Number(Array.isArray(row)?row[1]:row.value) || 0
    }));
  }
  return result;
}
export function nightReportRows(rows) {
  return (Array.isArray(rows)?rows:[]).map(row=>Array.isArray(row)?row:[row.label,row.value]);
}
