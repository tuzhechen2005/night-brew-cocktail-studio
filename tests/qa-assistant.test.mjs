import assert from "node:assert/strict";
import test from "node:test";

import { cocktails } from "../data/cocktails.ts";
import { answerCocktailQuestion, detectIntent } from "../lib/cocktails/assistant.ts";
import { assistantCatalog } from "../lib/cocktails/catalog.ts";
import { requestBuiltWorker } from "./helpers/worker.mjs";

function postAssistant(body) {
  return requestBuiltWorker("/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  });
}

test("assistant distinguishes the five required user intents", () => {
  assert.equal(detectIntent("盘尼西林怎么做？"), "recipe");
  assert.equal(detectIntent("这杯太甜了，帮我调得干爽一点"), "adjust");
  assert.equal(detectIntent("没有金巴利，可以用什么代替？"), "substitute");
  assert.equal(detectIntent("我想从传统酸酒开发一款新酒"), "create");
  assert.equal(detectIntent("今天想喝一杯清爽低度的，推荐一下"), "recommend");
});

test("recipe Q&A searches the real full catalog, not the six-item fallback", () => {
  assert.ok(cocktails.length >= 80, "precondition: real catalog must be loaded");
  assert.equal(assistantCatalog.length, cocktails.length, "assistant catalog must adapt every real recipe");
  const result = answerCocktailQuestion("盘尼西林怎么做？", { cocktails: assistantCatalog });
  assert.equal(result.intent, "recipe");
  assert.match(result.reply, /盘尼西林|Penicillin/u);
  assert.match(result.reply, /Scotch|苏格兰|威士忌/u);
  assert.match(result.reply, /lemon|柠檬/u);
  assert.match(result.reply, /ginger|姜/u);
  assert.doesNotMatch(result.reply, /需要先知道|没有找到/u);
});

test("public assistant API also uses the full catalog and returns actionable recipe detail", async () => {
  const response = await postAssistant({ message: "盘尼西林怎么做？" });
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^application\/json\b/iu);
  assert.equal(response.headers.get("cache-control"), "no-store");
  const result = await response.json();
  assert.equal(result.intent, "recipe");
  assert.match(result.reply, /盘尼西林|Penicillin/u);
  assert.match(result.reply, /Scotch|苏格兰|威士忌/u);
  assert.match(result.reply, /ginger|姜/u);
});

test("adjustment, substitution, creation and recommendation responses are concrete", () => {
  const adjusted = answerCocktailQuestion("内格罗尼太苦太烈，帮我调整", { cocktails: assistantCatalog });
  assert.equal(adjusted.intent, "adjust");
  assert.match(adjusted.reply, /内格罗尼|Negroni/u);
  assert.match(adjusted.reply, /ml|毫升|1\/4/u);

  const substituted = answerCocktailQuestion("内格罗尼没有金巴利怎么替代？", { cocktails: assistantCatalog });
  assert.equal(substituted.intent, "substitute");
  assert.match(substituted.reply, /金巴利/u);
  assert.match(substituted.reply, /Aperol|阿佩罗|意式苦味/u);

  const created = answerCocktailQuestion("参考古典配方，用威士忌开发一款清爽的新酒", {
    cocktails: assistantCatalog,
    availableIngredients: ["威士忌", "柠檬汁", "蜂蜜糖浆"],
  });
  assert.equal(created.intent, "create");
  assert.match(created.reply, /实验配方|ml|毫升/u);
  assert.match(created.reply, /威士忌|Whiskey/u);

  const recommended = answerCocktailQuestion("今天想喝清爽酸口的，推荐所有合适方向", { cocktails: assistantCatalog });
  assert.equal(recommended.intent, "recommend");
  assert.ok(recommended.matches?.length >= 3, "recommendation should brainstorm at least three ranked options");
  assert.ok(recommended.matches.every((match) => cocktails.some((cocktail) => cocktail.name === match.name)), "every match must come from the real catalog");
  assert.ok(new Set(recommended.matches.map((match) => match.name)).size === recommended.matches.length, "recommendations must not repeat recipes");
});

test("assistant API validates malformed, empty and oversized requests", async () => {
  const malformed = await requestBuiltWorker("/api/assistant", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: "{not-json",
  });
  assert.equal(malformed.status, 400);

  const empty = await postAssistant({ message: "   " });
  assert.equal(empty.status, 400);

  const oversized = await postAssistant({ message: "酒".repeat(2001) });
  assert.equal(oversized.status, 400);
});
