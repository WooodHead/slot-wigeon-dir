import assert from "node:assert/strict";
import test from "node:test";
import { unzipSync, strFromU8 } from "fflate";
import { buildBookingWorkbook } from "../src/lib/workbook";

test("sample workbook generates 5 valid xlsx sheets with live formulas", () => {
  const bytes = buildBookingWorkbook({ sampleOnly: true, hosts: 5, bookingsPerMonth: 500, billingCycle: "annual" });
  const zip = unzipSync(bytes);
  const sheetNames = Object.keys(zip).filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/.test(k));
  assert.equal(sheetNames.length, 5);
  const rateXml = strFromU8(zip["xl/worksheets/sheet2.xml"]);
  assert.match(rateXml, /<f>.*Inputs!\$B\$2.*<\/f>/);
  assert.match(strFromU8(zip["xl/workbook.xml"]), /Rate Comparison/);
  assert.match(strFromU8(zip["xl/workbook.xml"]), /Routing &amp; Calendar Scorecard/);
});

test("pro workbook includes all 27 priced models and 137 directory rows", () => {
  const bytes = buildBookingWorkbook({ sampleOnly: false, hosts: 10, bookingsPerMonth: 1500, billingCycle: "monthly" });
  const zip = unzipSync(bytes);
  const dirXml = strFromU8(zip["xl/worksheets/sheet4.xml"]);
  assert.ok(dirXml.includes("Calendly"));
  assert.ok(dirXml.includes("Easy!Appointments"));
  const rowCount = (dirXml.match(/<row r="/g) ?? []).length;
  assert.equal(rowCount, 138, `expected 1 header + 137 tools, got ${rowCount}`);
});
