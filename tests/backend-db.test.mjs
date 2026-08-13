import assert from "node:assert/strict";
import test from "node:test";

import { listPublishedCocktails, setFavorite } from "../db/d1-repository.ts";

class FakeStatement {
  constructor(database, query) {
    this.database = database;
    this.query = query;
    this.values = [];
  }
  bind(...values) {
    this.values = values;
    return this;
  }
  async all() {
    this.database.executed.push(this);
    return { results: this.database.results };
  }
  async first() {
    this.database.executed.push(this);
    return null;
  }
  async run() {
    this.database.executed.push(this);
    return { success: true };
  }
}

class FakeDb {
  results = [];
  executed = [];
  prepare(query) {
    return new FakeStatement(this, query);
  }
}

test("cocktail list uses bound values for filters and pagination", async () => {
  const db = new FakeDb();
  await listPublishedCocktails(db, { category: "经典", baseSpirit: "金酒", limit: 999, offset: -5 });
  assert.match(db.executed[0].query, /category = \?/);
  assert.match(db.executed[0].query, /base_spirit = \?/);
  assert.deepEqual(db.executed[0].values, ["经典", "金酒", 100, 0]);
});

test("favorites never interpolate visitor-controlled values", async () => {
  const db = new FakeDb();
  const visitor = "visitor-' OR 1=1";
  await setFavorite(db, { id: "fav-1", visitorId: visitor, cocktailId: "daiquiri", favorite: true });
  assert.ok(!db.executed[0].query.includes(visitor));
  assert.deepEqual(db.executed[0].values, ["fav-1", visitor, "daiquiri"]);
});
