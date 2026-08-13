import assert from "node:assert/strict";
import test from "node:test";

import {
  appendAssistantExchange,
  getCocktailBySlug,
  listPublishedCocktails,
  setFavorite,
} from "../db/d1-repository.ts";
import { assertPrepared, FakeD1Database } from "./helpers/fake-d1.mjs";

test("D1 list repository prepares filters and clamps pagination", async () => {
  const db = new FakeD1Database({ allResults: [[{ id: "1", slug: "negroni" }]] });
  const hostileCategory = "classic' OR 1=1 --";
  const rows = await listPublishedCocktails(db, {
    category: hostileCategory,
    baseSpirit: "gin",
    limit: 999,
    offset: -10,
  });

  assert.deepEqual(rows, [{ id: "1", slug: "negroni" }]);
  assert.match(db.prepared[0].query, /is_published = 1/u);
  assert.match(db.prepared[0].query, /category = \?/u);
  assert.match(db.prepared[0].query, /base_spirit = \?/u);
  assert.match(db.prepared[0].query, /LIMIT \? OFFSET \?/u);
  assertPrepared(db.prepared[0], [hostileCategory, "gin", 100, 0]);
});

test("D1 detail repository binds slug and recipe ID on both queries", async () => {
  const hostileSlug = "negroni' OR 1=1 --";
  const db = new FakeD1Database({
    firstResults: [{ id: "cocktail-1", slug: hostileSlug, name: "Negroni" }],
    allResults: [[{ name: "gin", amount: 30, unit: "ml" }]],
  });
  const result = await getCocktailBySlug(db, hostileSlug);

  assert.equal(result.slug, hostileSlug);
  assert.deepEqual(result.ingredients, [{ name: "gin", amount: 30, unit: "ml" }]);
  assert.match(db.prepared[0].query, /slug = \?/u);
  assert.match(db.prepared[0].query, /is_published = 1/u);
  assertPrepared(db.prepared[0], [hostileSlug]);
  assert.match(db.prepared[1].query, /cocktail_id = \?/u);
  assertPrepared(db.prepared[1], ["cocktail-1"]);
});

test("favorites use prepared statements for insert and delete", async () => {
  const visitorId = "visitor-' OR 1=1";
  const db = new FakeD1Database();
  await setFavorite(db, { id: "favorite-1", visitorId, cocktailId: "negroni", favorite: true });
  await setFavorite(db, { id: "favorite-1", visitorId, cocktailId: "negroni", favorite: false });

  assert.match(db.prepared[0].query, /INSERT INTO favorites/u);
  assert.match(db.prepared[0].query, /ON CONFLICT/u);
  assertPrepared(db.prepared[0], ["favorite-1", visitorId, "negroni"]);
  assert.match(db.prepared[1].query, /DELETE FROM favorites/u);
  assertPrepared(db.prepared[1], [visitorId, "negroni"]);
});

test("assistant persistence binds all content and batches an atomic exchange", async () => {
  const db = new FakeD1Database();
  const input = {
    sessionId: "session-' OR 1=1",
    userMessage: "没有金巴利怎么办？",
    assistantReply: "可以使用另一款意式苦味酒。",
    intent: "substitute",
  };
  await appendAssistantExchange(db, input);

  assert.equal(db.batches.length, 1);
  assert.equal(db.batches[0].length, 3);
  assertPrepared(db.prepared[0], [input.sessionId, input.userMessage]);
  assertPrepared(db.prepared[1], [input.sessionId, input.assistantReply, input.intent]);
  assertPrepared(db.prepared[2], [input.sessionId]);
});

test("recipes API exposes search/filter/pagination results with metadata", async () => {
  let route;
  try {
    route = await import("../app/api/recipes/route.ts");
  } catch (error) {
    assert.fail(`recipes API route is required: ${error.message}`);
  }
  assert.equal(typeof route.GET, "function", "recipes API must export GET");

  const response = await route.GET(new Request(
    "http://nightbrew.test/api/recipes?q=gin&category=Gin&strength=high&limit=2&page=1",
  ));
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^application\/json\b/iu);
  const payload = await response.json();
  assert.ok(Array.isArray(payload.items), "response must expose an items array");
  assert.ok(Number.isInteger(payload.pagination?.total) && payload.pagination.total >= payload.items.length, "pagination must expose an integer total before slicing");
  assert.equal(payload.pagination.page, 1);
  assert.equal(payload.pagination.limit, 2);
  assert.ok(payload.items.length <= 2, "limit must cap results");
  assert.ok(payload.items.length >= 1, "combined filters should return at least one real recipe");
  for (const recipe of payload.items) {
    assert.match([recipe.name, recipe.nameZh, recipe.category, ...recipe.ingredients.flatMap((item) => [item.name, item.nameZh])].join(" ").toLocaleLowerCase(), /gin/u);
    assert.match(recipe.category, /^Gin\b/u);
    assert.equal(recipe.strength, "high");
  }
});

test("recipes API rejects invalid pagination parameters", async () => {
  let route;
  try {
    route = await import("../app/api/recipes/route.ts");
  } catch (error) {
    assert.fail(`recipes API route is required: ${error.message}`);
  }

  for (const query of ["limit=0", "limit=101", "limit=banana", "page=0", "page=1.5", "offset=-1", "offset=1.5"]) {
    const response = await route.GET(new Request(`http://nightbrew.test/api/recipes?${query}`));
    assert.equal(response.status, 400, `${query} must be rejected with HTTP 400`);
    assert.match((await response.json()).error, /page|limit|offset/iu);
  }
});
