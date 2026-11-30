import test from "node:test";
import assert from "node:assert/strict";
import { loadCommunityCounter } from "../src/lib/counter.js";

test("loads total and paginates country flags through public read endpoints", async () => {
  const requests = [];
  const fetchMock = async (url) => {
    requests.push(url);
    if (url.endsWith("/total")) return Response.json({ total: 12345 });
    if (url.includes("offset=0")) return Response.json({ flags: ["🇨🇦", "🇮🇹"], total: 3 });
    return Response.json({ flags: ["🇺🇸"], total: 3 });
  };
  const result = await loadCommunityCounter("https://counter.example/", fetchMock);
  assert.deepEqual(result, { total: 12345, countries: ["🇨🇦", "🇮🇹", "🇺🇸"] });
  assert.equal(requests.length, 3);
  assert.ok(requests.every((url) => !url.includes("/increment")));
});

test("rejects unsuccessful counter responses", async () => {
  await assert.rejects(
    loadCommunityCounter("https://counter.example", async () => new Response(null, { status: 503 })),
    /Counter returned 503/,
  );
});

test("rejects malformed counter totals", async () => {
  await assert.rejects(
    loadCommunityCounter("https://counter.example", async () => Response.json({ total: "unknown" })),
    /valid total/,
  );
});

test("handles an empty country list", async () => {
  const result = await loadCommunityCounter("https://counter.example", async (url) =>
    url.endsWith("/total") ? Response.json({ total: 0 }) : Response.json({ flags: [], total: 0 }),
  );
  assert.deepEqual(result, { total: 0, countries: [] });
});
