import assert from "node:assert/strict";
import test from "node:test";

import { assistantCatalog, getRecipe, queryRecipes } from "../lib/cocktails/catalog.ts";
import { GET as listRecipes } from "../app/api/recipes/route.ts";
import { GET as recipeDetail } from "../app/api/recipes/[id]/route.ts";

test("assistant catalog adapts every curated recipe", () => {
  assert.equal(assistantCatalog.length, 80);
  const aviation = assistantCatalog.find((recipe) => recipe.name === "Aviation");
  assert.equal(aviation?.nameZh, "航空");
  assert.ok(aviation?.instructions?.length);
});

test("recipe query supports search, filters and bounded pagination", () => {
  const gin = queryRecipes({ category: "Gin", strength: "high", limit: 500 });
  assert.equal(gin.pagination.limit, 100);
  assert.ok(gin.items.length > 0);
  assert.ok(gin.items.every((recipe) => recipe.category.includes("Gin") && recipe.strength === "high"));

  const ingredientSearch = queryRecipes({ q: "紫罗兰" });
  assert.ok(ingredientSearch.items.some((recipe) => recipe.id === "aviation"));
  assert.equal(getRecipe("航空")?.id, "aviation");
});

test("recipes API returns list metadata and detail errors", async () => {
  const response = await listRecipes(new Request("https://example.test/api/recipes?q=negroni&limit=5"));
  assert.equal(response.status, 200);
  const body = await response.json();
  assert.equal(body.items[0].id, "negroni");
  assert.deepEqual(body.recipes, body.items);
  assert.equal(body.total, 1);
  assert.equal(body.pagination.total, 1);

  const detail = await recipeDetail(new Request("https://example.test"), { params: { id: "daiquiri" } });
  assert.equal(detail.status, 200);
  assert.equal((await detail.json()).recipe.name, "Daiquiri");

  const missing = await recipeDetail(new Request("https://example.test"), { params: Promise.resolve({ id: "missing" }) });
  assert.equal(missing.status, 404);
});

test("recipes API rejects invalid pagination", async () => {
  for (const query of ["limit=0", "limit=101", "limit=nope", "offset=-1", "offset=1.5", "page=0"]) {
    const response = await listRecipes(new Request(`https://example.test/api/recipes?${query}`));
    assert.equal(response.status, 400, query);
  }
});
