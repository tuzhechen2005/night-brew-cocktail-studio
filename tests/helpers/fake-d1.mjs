import assert from "node:assert/strict";

export class FakeD1Statement {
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
    this.database.executed.push({ operation: "all", statement: this });
    return { results: this.database.allResults.shift() ?? [] };
  }

  async first() {
    this.database.executed.push({ operation: "first", statement: this });
    return this.database.firstResults.shift() ?? null;
  }

  async run() {
    this.database.executed.push({ operation: "run", statement: this });
    return { success: true };
  }
}

export class FakeD1Database {
  constructor({ allResults = [], firstResults = [], withBatch = true } = {}) {
    this.allResults = [...allResults];
    this.firstResults = [...firstResults];
    this.executed = [];
    this.prepared = [];
    this.batches = [];
    if (!withBatch) this.batch = undefined;
  }

  prepare(query) {
    const statement = new FakeD1Statement(this, query);
    this.prepared.push(statement);
    return statement;
  }

  async batch(statements) {
    this.batches.push(statements);
    for (const statement of statements) {
      this.executed.push({ operation: "batch", statement });
    }
    return statements.map(() => ({ success: true }));
  }
}

export function assertPrepared(statement, expectedValues) {
  assert.ok(statement, "expected a D1 prepared statement");
  assert.match(statement.query, /\?/u, "query must use positional placeholders");
  assert.deepEqual(statement.values, expectedValues, "all external values must be bound in order");
  for (const value of expectedValues) {
    if (typeof value === "string" && value.length > 2) {
      assert.equal(statement.query.includes(value), false, `query interpolated the external value ${value}`);
    }
  }
}
