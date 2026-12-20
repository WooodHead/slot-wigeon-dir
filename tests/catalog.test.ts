import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { estimateMonthlyCost, getBenchmarkStats, itemBySlug, items, pricedItems } from "../src/lib/catalog";
import { budgetScenarios, comparePairs, guides } from "../src/data/collections";

test("catalog has 130+ unique tools, 25+ priced models, and 100% existing local media", () => {
  assert.ok(items.length >= 130, `expected >=130 items, got ${items.length}`);
  assert.ok(pricedItems.length >= 25, `expected >=25 priced items, got ${pricedItems.length}`);
  const slugs = new Set(items.map((i) => i.slug));
  assert.equal(slugs.size, items.length, "duplicate slugs found");
  for (const it of items) {
    const logo = path.resolve("public", it.logo.replace(/^\//, ""));
    const prev = path.resolve("public", it.preview.replace(/^\//, ""));
    assert.ok(fs.existsSync(logo), `missing logo for ${it.slug}`);
    assert.ok(fs.existsSync(prev), `missing preview for ${it.slug}`);
  }
});

test("pricing formulas match live-verified vendor rules", () => {
  const calendly = itemBySlug.get("calendly")!;
  assert.equal(estimateMonthlyCost(calendly, 1, 100, "annual").monthlyUsd, 0);
  assert.equal(estimateMonthlyCost(calendly, 2, 100, "annual").monthlyUsd, 20);
  assert.equal(estimateMonthlyCost(calendly, 6, 500, "annual").monthlyUsd, 96);

  const acuity = itemBySlug.get("acuity")!;
  assert.equal(estimateMonthlyCost(acuity, 1, 100, "annual").monthlyUsd, 16);
  assert.equal(estimateMonthlyCost(acuity, 6, 500, "annual").monthlyUsd, 27);
  assert.equal(estimateMonthlyCost(acuity, 12, 500, "annual").monthlyUsd, 55);
  assert.equal(estimateMonthlyCost(acuity, 40, 500, "annual").overCap, true);

  const cp = itemBySlug.get("chili-piper")!;
  assert.equal(estimateMonthlyCost(cp, 10, 500, "annual").monthlyUsd, 1250);
  assert.equal(estimateMonthlyCost(cp, 20, 500, "annual").monthlyUsd, 1475);

  const rh = itemBySlug.get("revenuehero")!;
  assert.equal(estimateMonthlyCost(rh, 10, 500, "annual").monthlyUsd, 329);

  const ss = itemBySlug.get("supersaas")!;
  assert.equal(estimateMonthlyCost(ss, 20, 300, "annual").monthlyUsd, 18);
  assert.equal(estimateMonthlyCost(ss, 20, 1500, "annual").monthlyUsd, 38);

  const cal = itemBySlug.get("cal-com")!;
  assert.equal(estimateMonthlyCost(cal, 1, 100, "annual").monthlyUsd, 0);
  assert.equal(estimateMonthlyCost(cal, 5, 500, "annual").monthlyUsd, 60);

  const easy = itemBySlug.get("easy-appointments")!;
  assert.equal(estimateMonthlyCost(easy, 50, 5000, "annual").monthlyUsd, 0);

  const stats = getBenchmarkStats(5, 500, "annual");
  assert.ok(stats.lowestCost !== null && stats.lowestCost > 0);
  assert.ok(stats.medianCost !== null && stats.medianCost >= stats.lowestCost);
});

test("collections reference only valid catalog slugs", () => {
  assert.equal(comparePairs.length, 28);
  assert.equal(budgetScenarios.length, 24);
  assert.equal(guides.length, 4);
  for (const p of comparePairs) {
    assert.ok(itemBySlug.has(p.a), `missing pair.a ${p.a}`);
    assert.ok(itemBySlug.has(p.b), `missing pair.b ${p.b}`);
  }
  for (const s of budgetScenarios) {
    for (const slug of s.focusSlugs) assert.ok(itemBySlug.has(slug), `missing scenario slug ${slug}`);
  }
});
