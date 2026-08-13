export type FlavorKey =
  | "sweet"
  | "sour"
  | "bitter"
  | "strong"
  | "refreshing"
  | "fruity"
  | "herbal"
  | "smoky";

export interface IngredientLike {
  name: string;
  amount?: number | string;
  unit?: string;
  note?: string;
  optional?: boolean;
}

/** A deliberately permissive shape so curated data can evolve independently. */
export interface CocktailLike {
  id?: string | number;
  slug?: string;
  name: string;
  nameZh?: string;
  englishName?: string;
  aliases?: string[];
  description?: string;
  ingredients: Array<IngredientLike | string>;
  instructions?: string[] | string;
  method?: string;
  garnish?: string;
  glass?: string;
  category?: string;
  baseSpirit?: string;
  flavor?: Partial<Record<FlavorKey, number>> | FlavorKey[] | string[];
  tags?: string[];
  abv?: number;
}

export type AssistantIntent =
  | "recipe"
  | "adjust"
  | "substitute"
  | "recommend"
  | "create"
  | "general";

export interface AssistantContext {
  selectedCocktail?: string | CocktailLike;
  preferences?: string[];
  availableIngredients?: string[];
  excludedIngredients?: string[];
  cocktails?: CocktailLike[];
}

export interface AssistantRequest {
  message: string;
  context?: AssistantContext;
}

export interface CocktailSummary {
  name: string;
  nameZh?: string;
  reason: string;
  missingIngredients?: string[];
}

export interface AssistantResponse {
  reply: string;
  intent: AssistantIntent;
  suggestions?: string[];
  matches?: CocktailSummary[];
}
