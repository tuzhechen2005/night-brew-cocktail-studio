// @ts-expect-error Node 22 executes TypeScript directly in backend tests; Vite bundles it for Workers.
import { cocktailById, cocktails, type Cocktail } from "../../data/cocktails.ts";
import type { CocktailLike } from "./types.ts";

export interface RecipeQuery {
  q?: string;
  category?: string;
  strength?: string;
  difficulty?: string;
  ibaStatus?: string;
  page?: number;
  limit?: number;
  offset?: number;
}

export interface RecipePage {
  items: Cocktail[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    offset: number;
  };
}

const normalize = (value: string) => value.trim().toLocaleLowerCase();

const commonAliases: Record<string, string[]> = {
  daiquiri: ["黛绮莉"],
  "moscow-mule": ["莫斯科骡子"],
  "old-fashioned": ["古典鸡尾酒"],
};

export function toAssistantCocktail(cocktail: Cocktail): CocktailLike {
  return {
    id: cocktail.id,
    slug: cocktail.id,
    name: cocktail.name,
    nameZh: cocktail.nameZh,
    aliases: commonAliases[cocktail.id],
    description: cocktail.storyZh,
    ingredients: cocktail.ingredients.map((ingredient) => ({
      name: ingredient.nameZh,
      amount: ingredient.amountText ?? ingredient.amountMl,
      unit: ingredient.amountText || ingredient.amountMl === 0 ? undefined : "ml",
      note: ingredient.name,
      optional: ingredient.optional,
    })),
    instructions: cocktail.stepsZh,
    method: cocktail.method,
    garnish: cocktail.garnish,
    glass: cocktail.glass,
    category: cocktail.category,
    baseSpirit: cocktail.category.split("/")[0]?.trim(),
    flavor: cocktail.flavorTags.zh,
    tags: [
      ...cocktail.flavorTags.zh,
      ...cocktail.flavorTags.en,
      cocktail.strength,
      cocktail.difficulty,
      cocktail.ibaStatus,
    ],
  };
}

/** The single assistant-ready view of all curated recipes. */
export const assistantCatalog: CocktailLike[] = cocktails.map(toAssistantCocktail);

export function queryRecipes(query: RecipeQuery = {}): RecipePage {
  const page = Math.max(1, Math.trunc(query.page ?? 1));
  const limit = Math.min(100, Math.max(1, Math.trunc(query.limit ?? 20)));
  const offset = Math.max(0, Math.trunc(query.offset ?? (page - 1) * limit));
  const search = normalize(query.q ?? "");
  const category = normalize(query.category ?? "");
  const strength = normalize(query.strength ?? "");
  const difficulty = normalize(query.difficulty ?? "");
  const ibaStatus = normalize(query.ibaStatus ?? "");

  const filtered = cocktails.filter((cocktail) => {
    if (category && !normalize(cocktail.category).includes(category)) return false;
    if (strength && normalize(cocktail.strength) !== strength) return false;
    if (difficulty && normalize(cocktail.difficulty) !== difficulty) return false;
    if (ibaStatus && normalize(cocktail.ibaStatus) !== ibaStatus) return false;
    if (!search) return true;
    const searchable = [
      cocktail.id,
      cocktail.name,
      cocktail.nameZh,
      cocktail.category,
      cocktail.storyZh,
      ...cocktail.flavorTags.en,
      ...cocktail.flavorTags.zh,
      ...cocktail.ingredients.flatMap((ingredient) => [ingredient.name, ingredient.nameZh]),
    ]
      .join(" ")
      .toLocaleLowerCase();
    return searchable.includes(search);
  });

  const total = filtered.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / limit);
  return {
    items: filtered.slice(offset, offset + limit),
    pagination: { page, limit, total, totalPages, offset },
  };
}

export function getRecipe(id: string): Cocktail | undefined {
  const direct = cocktailById.get(id);
  if (direct) return direct;
  const target = normalize(id);
  return cocktails.find(
    (cocktail) => normalize(cocktail.name) === target || normalize(cocktail.nameZh) === target,
  );
}
