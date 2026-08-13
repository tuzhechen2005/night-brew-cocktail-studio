import assert from "node:assert/strict";
import test from "node:test";

import { answerCocktailQuestion, detectIntent } from "../lib/cocktails/assistant.ts";

test("detects all core assistant intents", () => {
  assert.equal(detectIntent("黛绮莉怎么做"), "recipe");
  assert.equal(detectIntent("这杯太甜了怎么调整"), "adjust");
  assert.equal(detectIntent("没有青柠汁怎么代替"), "substitute");
  assert.equal(detectIntent("推荐一杯清爽的"), "recommend");
  assert.equal(detectIntent("我想自创一杯新酒"), "create");
});

test("returns a concrete recipe", () => {
  const result = answerCocktailQuestion("黛绮莉怎么做？");
  assert.equal(result.intent, "recipe");
  assert.match(result.reply, /白朗姆酒 60ml/);
  assert.match(result.reply, /青柠汁 25ml/);
});

test("recommends against preferences and pantry", () => {
  const result = answerCocktailQuestion("推荐一杯清爽酸口的酒", {
    availableIngredients: ["白朗姆酒", "青柠汁", "糖浆"],
  });
  assert.equal(result.intent, "recommend");
  assert.equal(result.matches?.[0]?.name, "Daiquiri");
  assert.deepEqual(result.matches?.[0]?.missingIngredients, undefined);
});

test("supports a caller-provided catalog", () => {
  const result = answerCocktailQuestion("测试特调怎么做", {
    cocktails: [{ name: "Test Highball", nameZh: "测试特调", ingredients: ["金酒 30ml", "苏打水 90ml"], instructions: ["加冰直调"] }],
  });
  assert.equal(result.intent, "recipe");
  assert.match(result.reply, /苏打水 90ml/);
});
