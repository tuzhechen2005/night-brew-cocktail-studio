import { sql } from "drizzle-orm";
import {
  index,
  integer,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

export const cocktails = sqliteTable(
  "cocktails",
  {
    id: text("id").primaryKey(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    nameZh: text("name_zh"),
    description: text("description").notNull().default(""),
    instructionsJson: text("instructions_json").notNull().default("[]"),
    method: text("method"),
    glass: text("glass"),
    garnish: text("garnish"),
    baseSpirit: text("base_spirit"),
    category: text("category"),
    flavorJson: text("flavor_json").notNull().default("{}"),
    tagsJson: text("tags_json").notNull().default("[]"),
    abv: real("abv"),
    isPublished: integer("is_published", { mode: "boolean" }).notNull().default(true),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("idx_cocktails_slug").on(table.slug),
    index("idx_cocktails_category_published").on(table.category, table.isPublished),
    index("idx_cocktails_base_spirit_published").on(table.baseSpirit, table.isPublished),
  ],
);

export const ingredients = sqliteTable(
  "ingredients",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    canonicalName: text("canonical_name").notNull(),
    nameZh: text("name_zh"),
    category: text("category"),
    alcoholic: integer("alcoholic", { mode: "boolean" }).notNull().default(false),
    aliasesJson: text("aliases_json").notNull().default("[]"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [uniqueIndex("idx_ingredients_canonical_name").on(table.canonicalName)],
);

export const cocktailIngredients = sqliteTable(
  "cocktail_ingredients",
  {
    cocktailId: text("cocktail_id")
      .notNull()
      .references(() => cocktails.id, { onDelete: "cascade" }),
    ingredientId: integer("ingredient_id")
      .notNull()
      .references(() => ingredients.id, { onDelete: "restrict" }),
    amount: real("amount"),
    unit: text("unit"),
    note: text("note"),
    optional: integer("optional", { mode: "boolean" }).notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (table) => [
    primaryKey({ columns: [table.cocktailId, table.ingredientId] }),
    index("idx_cocktail_ingredients_ingredient_id").on(table.ingredientId),
  ],
);

/** Anonymous visitor ids keep favorites useful without requiring an account system. */
export const favorites = sqliteTable(
  "favorites",
  {
    id: text("id").primaryKey(),
    visitorId: text("visitor_id").notNull(),
    cocktailId: text("cocktail_id")
      .notNull()
      .references(() => cocktails.id, { onDelete: "cascade" }),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [
    uniqueIndex("idx_favorites_visitor_cocktail").on(table.visitorId, table.cocktailId),
    index("idx_favorites_visitor_created").on(table.visitorId, table.createdAt),
  ],
);

export const assistantSessions = sqliteTable(
  "assistant_sessions",
  {
    id: text("id").primaryKey(),
    visitorId: text("visitor_id").notNull(),
    title: text("title"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
    updatedAt: text("updated_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_assistant_sessions_visitor_updated").on(table.visitorId, table.updatedAt)],
);

export const assistantMessages = sqliteTable(
  "assistant_messages",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    sessionId: text("session_id")
      .notNull()
      .references(() => assistantSessions.id, { onDelete: "cascade" }),
    role: text("role", { enum: ["user", "assistant"] }).notNull(),
    content: text("content").notNull(),
    intent: text("intent"),
    createdAt: text("created_at").notNull().default(sql`CURRENT_TIMESTAMP`),
  },
  (table) => [index("idx_assistant_messages_session_created").on(table.sessionId, table.createdAt)],
);

export type CocktailRow = typeof cocktails.$inferSelect;
export type IngredientRow = typeof ingredients.$inferSelect;
export type FavoriteRow = typeof favorites.$inferSelect;
export type AssistantSessionRow = typeof assistantSessions.$inferSelect;
