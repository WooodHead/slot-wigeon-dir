import assert from "node:assert/strict";
import test from "node:test";
import { createApi } from "../src/worker/api";

function makeMockDb() {
  return {
    prepare() {
      return {
        bind() {
          return this;
        },
        async all() {
          return { results: [] };
        },
        async run() {
          return { success: true };
        },
      };
    },
  } as unknown as D1Database;
}

const env = { DB: makeMockDb(), SITE_STAGE: "local" };

test("health and sample export respond 200", async () => {
  const app = createApi();
  const h = await app.request("/api/health", {}, env);
  assert.equal(h.status, 200);
  const data = (await h.json()) as { ok: boolean; productId: string; count: number; priced: number };
  assert.equal(data.ok, true);
  assert.equal(data.productId, "slot-wigeon-dir");
  assert.ok(data.count >= 130);
  assert.ok(data.priced >= 25);

  const s = await app.request("/api/export/sample?hosts=5&bookings=500&cycle=annual", {}, env);
  assert.equal(s.status, 200);
  assert.match(s.headers.get("content-type") ?? "", /spreadsheetml\.sheet/);
});

test("cross-site POST is blocked with 403 and empty logout succeeds 200", async () => {
  const app = createApi();
  const cs = await app.request(
    "/api/metrics",
    { method: "POST", headers: { Origin: "https://evil.example", "Content-Type": "application/json" }, body: "{}" },
    env,
  );
  assert.equal(cs.status, 403);

  const lo = await app.request("/api/account/logout", { method: "POST" }, env);
  assert.equal(lo.status, 200);
});

test("protected workbook and submissions gate unauthenticated callers with 401", async () => {
  const app = createApi();
  const wb = await app.request("/api/export/workbook", {}, env);
  assert.equal(wb.status, 401);
  const sub = await app.request("/api/submissions", {}, env);
  assert.equal(sub.status, 401);
});
