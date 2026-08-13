// @ts-ignore Node 22 executes the TypeScript sources directly in backend tests.
export { answerCocktailQuestion, detectIntent } from "./assistant.ts";
// @ts-ignore See above; the deployment build bundles this import.
export { fallbackCocktails, substitutions } from "./knowledge.ts";
// @ts-ignore See above; the deployment build bundles this import.
export { assistantCatalog, getRecipe, queryRecipes, toAssistantCocktail } from "./catalog.ts";
export type * from "./types.ts";
