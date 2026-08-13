import assert from "node:assert/strict";
import test from "node:test";

import { cocktailById, cocktailCoverage, cocktails } from "../data/cocktails.ts";

const idPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/u;
const validStrengths = new Set(["none", "low", "medium", "high"]);
const validDifficulties = new Set(["easy", "medium", "advanced"]);

test("curated catalog contains at least 80 complete, uniquely identified recipes", () => {
  assert.ok(cocktails.length >= 80, `expected at least 80 recipes, received ${cocktails.length}`);

  const ids = cocktails.map((cocktail) => cocktail.id);
  assert.equal(new Set(ids).size, ids.length, "recipe IDs must be unique");
  assert.equal(cocktailById.size, cocktails.length, "ID index must contain every recipe exactly once");

  for (const cocktail of cocktails) {
    const label = cocktail.id || cocktail.name || "unnamed recipe";
    assert.match(cocktail.id, idPattern, `${label}: ID must be URL-safe kebab-case`);
    assert.ok(cocktail.name.trim(), `${label}: English name is required`);
    assert.ok(cocktail.nameZh.trim(), `${label}: Chinese name is required`);
    assert.ok(cocktail.category.trim(), `${label}: category is required`);
    assert.ok(validStrengths.has(cocktail.strength), `${label}: invalid strength`);
    assert.ok(validDifficulties.has(cocktail.difficulty), `${label}: invalid difficulty`);
    assert.ok(cocktail.method.trim(), `${label}: method is required`);
    assert.ok(cocktail.glass.trim(), `${label}: glassware is required`);
    assert.ok(cocktail.garnish.trim(), `${label}: garnish guidance is required (use "None" when appropriate)`);
    assert.ok(cocktail.storyZh.trim().length >= 12, `${label}: meaningful Chinese background is required`);
    assert.ok(cocktail.stepsZh.length >= 1, `${label}: at least one preparation step is required`);
    assert.ok(cocktail.stepsZh.every((step) => step.trim().length >= 4), `${label}: preparation steps must be meaningful`);
    assert.ok(cocktail.ingredients.length >= 2, `${label}: at least two ingredients are required`);
    assert.ok(cocktail.flavorTags.en.length >= 1, `${label}: English flavor tags are required`);
    assert.ok(cocktail.flavorTags.zh.length >= 1, `${label}: Chinese flavor tags are required`);
    assert.ok(cocktail.substitutions.length >= 1, `${label}: substitution guidance is required`);
    assert.ok(cocktail.source.name.trim(), `${label}: source name is required`);
    assert.match(cocktail.source.url, /^https:\/\//u, `${label}: source must be an HTTPS URL`);

    for (const ingredient of cocktail.ingredients) {
      assert.ok(ingredient.name.trim(), `${label}: ingredient English name is required`);
      assert.ok(ingredient.nameZh.trim(), `${label}: ingredient Chinese name is required`);
      assert.ok(Number.isFinite(ingredient.amountMl) && ingredient.amountMl >= 0, `${label}: ingredient amount must be a non-negative number`);
      assert.ok(ingredient.amountMl > 0 || ingredient.amountText?.trim(), `${label}: zero-ml ingredient needs a human-readable quantity`);
    }
  }
});

test("catalog exposes honest coverage totals", () => {
  const nonAlcoholic = cocktails.filter((cocktail) => cocktail.strength === "none");
  assert.equal(cocktailCoverage.total, cocktails.length);
  assert.equal(cocktailCoverage.nonAlcoholic, nonAlcoholic.length);
  assert.equal(cocktailCoverage.alcoholic, cocktails.length - nonAlcoholic.length);
  assert.equal(cocktailCoverage.ibaOfficial, cocktails.filter((cocktail) => cocktail.ibaStatus !== "Not listed").length);
  assert.ok(nonAlcoholic.length >= 7, `expected at least 7 non-alcoholic recipes, received ${nonAlcoholic.length}`);
  assert.ok(nonAlcoholic.every((cocktail) => /^Non-alcoholic\b/u.test(cocktail.category)), "zero-proof recipes must be clearly categorized");
});

test("catalog covers all major home-bar base spirit families", () => {
  const searchable = cocktails.map((cocktail) => [
    cocktail.category,
    ...cocktail.ingredients.flatMap((ingredient) => [ingredient.name, ingredient.nameZh]),
  ].join(" ").toLocaleLowerCase()).join("\n");

  const families = {
    gin: /\bgin\b|金酒/u,
    rum: /\brum\b|朗姆/u,
    whiskey: /whisk(?:e)?y|bourbon|scotch|威士忌|波本/u,
    vodka: /vodka|伏特加/u,
    tequila: /tequila|agave|mezcal|龙舌兰|梅斯卡尔/u,
    brandy: /brandy|cognac|白兰地|干邑/u,
  };

  for (const [family, pattern] of Object.entries(families)) {
    assert.match(searchable, pattern, `missing major base-spirit family: ${family}`);
  }
});
