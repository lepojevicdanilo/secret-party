import { test } from "node:test";
import assert from "node:assert/strict";
import { encodeNightReport, nightReportRows } from "../lib/nightReport.js";
test("reports serialize without nested arrays and preserve display rows",()=>{
  const report={total:300,topTables:[["1",300]],topDrinks:[["Kola",2]],waiters:[["Ana",300]]};
  const stored=encodeNightReport(report);
  for(const key of ["topTables","topDrinks","waiters"]){
    assert.ok(stored[key].every(row=>!Array.isArray(row)));
    assert.deepEqual(nightReportRows(stored[key]),report[key]);
    assert.deepEqual(nightReportRows(report[key]),report[key]);
  }
  assert.equal(stored.total,300);
});
