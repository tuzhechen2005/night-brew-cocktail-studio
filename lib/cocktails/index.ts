// @ts-expect-error Node 22 executes the TypeScript sources directly in backend tests.
export { answerCocktailQuestion, detectIntent } from "./assistant.ts";
// @ts-expect-error See above; the deployment build bundles this import.
export { fallbackCocktails, substitutions } from "./knowledge.ts";
// @ts-expect-error See above; the deployment build bundles this import.
export { assistantCatalog, getRecipe, queryRecipes, toAssistantCocktail } from "./catalog.ts";
export type * from "./types.ts";
