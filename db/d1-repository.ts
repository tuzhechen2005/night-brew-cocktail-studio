/** Minimal D1 interfaces keep repository logic unit-testable outside Workers. */
export interface D1PreparedStatementLike {
  bind(...values: unknown[]): D1PreparedStatementLike;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results?: T[] }>;
  run(): Promise<unknown>;
}

export interface D1DatabaseLike {
  prepare(query: string): D1PreparedStatementLike;
  batch?<T = unknown>(statements: D1PreparedStatementLike[]): Promise<T[]>;
}

export interface CocktailListItem {
  id: string;
  slug: string;
  name: string;
  nameZh: string | null;
  description: string;
  baseSpirit: string | null;
  category: string | null;
  flavorJson: string;
  tagsJson: string;
  abv: number | null;
}

export async function listPublishedCocktails(
  db: D1DatabaseLike,
  options: { category?: string; baseSpirit?: string; limit?: number; offset?: number } = {},
): Promise<CocktailListItem[]> {
  const predicates = ["is_published = 1"];
  const values: unknown[] = [];
  if (options.category) {
    predicates.push("category = ?");
    values.push(options.category);
  }
  if (options.baseSpirit) {
    predicates.push("base_spirit = ?");
    values.push(options.baseSpirit);
  }
  const limit = Math.min(Math.max(options.limit ?? 50, 1), 100);
  const offset = Math.max(options.offset ?? 0, 0);
  values.push(limit, offset);
  const statement = db.prepare(
    `SELECT id, slug, name, name_zh AS nameZh, description, base_spirit AS baseSpirit,
            category, flavor_json AS flavorJson, tags_json AS tagsJson, abv
       FROM cocktails
      WHERE ${predicates.join(" AND ")}
      ORDER BY name ASC
      LIMIT ? OFFSET ?`,
  );
  const result = await statement.bind(...values).all<CocktailListItem>();
  return result.results ?? [];
}

export async function getCocktailBySlug(db: D1DatabaseLike, slug: string) {
  const cocktail = await db
    .prepare(
      `SELECT id, slug, name, name_zh AS nameZh, description,
              instructions_json AS instructionsJson, method, glass, garnish,
              base_spirit AS baseSpirit, category, flavor_json AS flavorJson,
              tags_json AS tagsJson, abv
         FROM cocktails
        WHERE slug = ? AND is_published = 1
        LIMIT 1`,
    )
    .bind(slug)
    .first<Record<string, unknown>>();
  if (!cocktail) return null;
  const ingredientResult = await db
    .prepare(
      `SELECT i.canonical_name AS name, i.name_zh AS nameZh, ci.amount, ci.unit,
              ci.note, ci.optional
         FROM cocktail_ingredients ci
         JOIN ingredients i ON i.id = ci.ingredient_id
        WHERE ci.cocktail_id = ?
        ORDER BY ci.sort_order ASC`,
    )
    .bind(cocktail.id)
    .all();
  return { ...cocktail, ingredients: ingredientResult.results ?? [] };
}

export async function setFavorite(
  db: D1DatabaseLike,
  input: { id: string; visitorId: string; cocktailId: string; favorite: boolean },
) {
  if (input.favorite) {
    return db
      .prepare(
        `INSERT INTO favorites (id, visitor_id, cocktail_id)
         VALUES (?, ?, ?)
         ON CONFLICT(visitor_id, cocktail_id) DO NOTHING`,
      )
      .bind(input.id, input.visitorId, input.cocktailId)
      .run();
  }
  return db
    .prepare("DELETE FROM favorites WHERE visitor_id = ? AND cocktail_id = ?")
    .bind(input.visitorId, input.cocktailId)
    .run();
}

export async function appendAssistantExchange(
  db: D1DatabaseLike,
  input: { sessionId: string; userMessage: string; assistantReply: string; intent: string },
) {
  const user = db
    .prepare("INSERT INTO assistant_messages (session_id, role, content) VALUES (?, 'user', ?)")
    .bind(input.sessionId, input.userMessage);
  const assistant = db
    .prepare("INSERT INTO assistant_messages (session_id, role, content, intent) VALUES (?, 'assistant', ?, ?)")
    .bind(input.sessionId, input.assistantReply, input.intent);
  const touch = db
    .prepare("UPDATE assistant_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = ?")
    .bind(input.sessionId);
  if (db.batch) return db.batch([user, assistant, touch]);
  return Promise.all([user.run(), assistant.run(), touch.run()]);
}
