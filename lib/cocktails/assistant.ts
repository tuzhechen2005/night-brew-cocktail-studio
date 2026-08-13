// Node 22 runs these modules directly in backend tests; Vite also bundles them for Workers.
// @ts-expect-error TypeScript requires allowImportingTsExtensions although this project is no-emit.
import { fallbackCocktails, substitutions } from "./knowledge.ts";
// @ts-expect-error See above; this explicit extension is required by Node's ESM loader.
import { assistantCatalog } from "./catalog.ts";
import type {
  AssistantContext,
  AssistantIntent,
  AssistantResponse,
  CocktailLike,
  CocktailSummary,
  FlavorKey,
  IngredientLike,
} from "./types.ts";

const flavorWords: Record<FlavorKey, string[]> = {
  sweet: ["甜", "甜口", "柔和"],
  sour: ["酸", "酸爽", "柑橘"],
  bitter: ["苦", "苦甜", "开胃"],
  strong: ["烈", "酒感", "浓烈", "高度"],
  refreshing: ["清爽", "清新", "低度", "长饮"],
  fruity: ["果味", "水果", "热带"],
  herbal: ["草本", "香料", "复杂"],
  smoky: ["烟熏", "泥煤"],
};

const normal = (value: string) => value.toLocaleLowerCase().replace(/[\s·_\-—，。！？,.!?]/g, "");

function ingredientName(ingredient: IngredientLike | string): string {
  return typeof ingredient === "string" ? ingredient : ingredient.name;
}

function formatIngredient(ingredient: IngredientLike | string): string {
  if (typeof ingredient === "string") return ingredient;
  const amount = ingredient.amount === undefined ? "适量" : `${ingredient.amount}${ingredient.unit ?? ""}`;
  return `${ingredient.name} ${amount}${ingredient.optional ? "（可选）" : ""}${ingredient.note ? `，${ingredient.note}` : ""}`;
}

function displayName(cocktail: CocktailLike): string {
  return cocktail.nameZh ? `${cocktail.nameZh}（${cocktail.name}）` : cocktail.name;
}

function namesOf(cocktail: CocktailLike): string[] {
  return [cocktail.name, cocktail.nameZh, cocktail.englishName, ...(cocktail.aliases ?? [])].filter(Boolean) as string[];
}

function findCocktail(message: string, context: AssistantContext, catalog: CocktailLike[]): CocktailLike | undefined {
  if (typeof context.selectedCocktail === "object") return context.selectedCocktail;
  const target = normal(message);
  const byMessage = catalog.find((item) => namesOf(item).some((name) => target.includes(normal(name))));
  if (byMessage) return byMessage;
  if (typeof context.selectedCocktail === "string") {
    const selected = normal(context.selectedCocktail);
    return catalog.find((item) => namesOf(item).some((name) => normal(name).includes(selected) || selected.includes(normal(name))));
  }
}

export function detectIntent(message: string): AssistantIntent {
  if (/(没有|缺少|缺了|用完|代替|替代|换成|without|substitut)/i.test(message)) return "substitute";
  if (/(自创|原创|开发|设计|创新|新的一杯|twist|create)/i.test(message)) return "create";
  if (/(调(整|甜|酸|淡|烈)|太甜|太酸|太苦|太烈|更甜|更酸|更苦|更烈|清爽一点|change|adjust)/i.test(message)) return "adjust";
  if (/(推荐|今天喝|喝什么|适合我|来一杯|选择|recommend)/i.test(message)) return "recommend";
  if (/(怎么做|做法|配方|步骤|recipe|how.*make)/i.test(message)) return "recipe";
  return "general";
}

function recipeReply(cocktail: CocktailLike): AssistantResponse {
  const instructions = Array.isArray(cocktail.instructions)
    ? cocktail.instructions
    : cocktail.instructions
      ? [cocktail.instructions]
      : cocktail.method
        ? [cocktail.method]
        : ["将材料按适合的方式充分冰镇、稀释后出杯。"];
  const finish = [cocktail.glass && `杯型：${cocktail.glass}`, cocktail.garnish && `装饰：${cocktail.garnish}`]
    .filter(Boolean)
    .join("；");
  return {
    intent: "recipe",
    reply: `${displayName(cocktail)}\n\n材料\n${cocktail.ingredients.map((item) => `• ${formatIngredient(item)}`).join("\n")}\n\n做法\n${instructions.map((step, index) => `${index + 1}. ${step}`).join("\n")}${finish ? `\n\n${finish}` : ""}`,
    suggestions: ["根据我的口味调整这杯酒", "有材料缺少时怎么替代", "推荐一杯风格相近的酒"],
  };
}

function mentionedFlavors(message: string, preferences: string[] = []): FlavorKey[] {
  const target = [...preferences, message].join(" ");
  return (Object.entries(flavorWords) as Array<[FlavorKey, string[]]>)
    .filter(([, words]) => words.some((word) => target.includes(word)))
    .map(([key]) => key);
}

function flavorScore(cocktail: CocktailLike, flavors: FlavorKey[]): number {
  if (!flavors.length) return 1;
  const tags = [...(cocktail.tags ?? []), ...(Array.isArray(cocktail.flavor) ? cocktail.flavor : [])].join(" ");
  return flavors.reduce((score, flavor) => {
    if (cocktail.flavor && !Array.isArray(cocktail.flavor) && typeof cocktail.flavor === "object") {
      score += Number(cocktail.flavor[flavor] ?? 0);
    }
    if (flavorWords[flavor].some((word) => tags.includes(word))) score += 3;
    return score;
  }, 0);
}

function recommend(message: string, context: AssistantContext, catalog: CocktailLike[]): AssistantResponse {
  const flavors = mentionedFlavors(message, context.preferences);
  const available = (context.availableIngredients ?? []).map(normal);
  const excluded = (context.excludedIngredients ?? []).map(normal);
  const ranked = catalog
    .map((cocktail) => {
      const ingredients = cocktail.ingredients.map((item) => normal(ingredientName(item)));
      const excludedHit = ingredients.some((name) => excluded.some((item) => name.includes(item) || item.includes(name)));
      const missing = available.length
        ? cocktail.ingredients.filter((item) => {
            const name = normal(ingredientName(item));
            return !available.some((owned) => name.includes(owned) || owned.includes(name));
          }).map(ingredientName)
        : [];
      return { cocktail, score: flavorScore(cocktail, flavors) + (available.length ? Math.max(0, 4 - missing.length) : 0), missing, excludedHit };
    })
    .filter((item) => !item.excludedHit)
    .sort((a, b) => b.score - a.score || a.missing.length - b.missing.length)
    .slice(0, 3);
  const matches: CocktailSummary[] = ranked.map(({ cocktail, missing }) => ({
    name: cocktail.name,
    nameZh: cocktail.nameZh,
    reason: flavors.length ? `符合${flavors.map((key) => flavorWords[key][0]).join("、")}取向` : cocktail.tags?.slice(0, 2).join("、") || "结构平衡、适合作为今日选择",
    missingIngredients: missing.length ? missing : undefined,
  }));
  return {
    intent: "recommend",
    reply: matches.length
      ? `我会优先推荐：\n${matches.map((item, index) => `${index + 1}. ${item.nameZh ? `${item.nameZh}（${item.name}）` : item.name}：${item.reason}${item.missingIngredients?.length ? `；还缺 ${item.missingIngredients.join("、")}` : ""}`).join("\n")}\n\n如果告诉我基酒、酸甜度、酒精强度和现有材料，我还能把范围收得更准。`
      : "目前没有找到同时满足条件的配方。可以放宽一种限制，或告诉我最想保留的风味。",
    matches,
    suggestions: matches.slice(0, 2).map((item) => `查看${item.nameZh ?? item.name}的做法`),
  };
}

function substitute(message: string, cocktail?: CocktailLike): AssistantResponse {
  const candidates = Object.keys(substitutions).filter((name) => normal(message).includes(normal(name)));
  if (!candidates.length && cocktail) {
    candidates.push(...cocktail.ingredients.map(ingredientName).filter((name) => /没有|缺少|替代|代替/.test(message) && normal(message).includes(normal(name))));
  }
  const ingredient = candidates[0];
  if (!ingredient) {
    return {
      intent: "substitute",
      reply: "可以替代，但需要先知道缺的是哪一种材料，以及你手头有哪些酒、果汁和糖浆。替代时我会优先保持它的功能：酒体、酸度、甜度、苦度或香气。",
      suggestions: ["没有青柠汁怎么办", "没有金巴利怎么替代", "没有蛋清还能做吗"],
    };
  }
  const options = substitutions[ingredient] ?? ["选择同类别、相近甜度或酒精度的材料，并从原用量的 75% 开始试味"];
  return {
    intent: "substitute",
    reply: `${ingredient}可以这样替代：\n${options.map((item, index) => `${index + 1}. ${item}`).join("\n")}\n\n先少量加入、试味再补足。替代会改变平衡，因此酸味材料变化时同步微调糖，利口酒变化时同时留意甜度与酒精度。`,
    suggestions: cocktail ? [`重新给出${displayName(cocktail)}的替代版比例`, "根据我现有的材料推荐"] : ["根据我现有的材料推荐"],
  };
}

function adjust(message: string, cocktail?: CocktailLike): AssistantResponse {
  const rules: string[] = [];
  if (/太甜|少甜|不甜|降低甜/.test(message)) rules.push("糖浆或甜味利口酒先减少 5 ml；若酒体变薄，可增加 5 ml 基酒或 10 ml 苏打水");
  if (/更甜|甜一点/.test(message)) rules.push("糖浆每次增加 2.5–5 ml，摇匀试味，避免一次加得过多");
  if (/太酸|少酸|柔和/.test(message)) rules.push("柑橘汁减少 5 ml，或糖浆增加 2.5–5 ml；不要用大量糖完全遮住酸度");
  if (/更酸|酸一点|酸爽/.test(message)) rules.push("新鲜柑橘汁增加 5 ml，并视情况补 2.5 ml 糖浆保持结构");
  if (/太烈|低度|淡一点|酒感低/.test(message)) rules.push("基酒减少 10–15 ml，补 20–40 ml 苏打水或延长搅拌稀释");
  if (/更烈|酒感|浓烈/.test(message)) rules.push("基酒增加 5–10 ml，减少延长饮料；仍需保留约 15–25% 的冰融稀释");
  if (/太苦|少苦/.test(message)) rules.push("苦味材料减少约 1/4，并用 2.5–5 ml 糖浆或橙味成分圆润收尾");
  if (/清爽|清新/.test(message)) rules.push("加入 30–60 ml 冰镇苏打水，使用更多柑橘香气，并把总甜度略微降低");
  if (!rules.length) rules.push("一次只改变一个变量，每次以 5 ml 为步长试味，并记录最终比例");
  return {
    intent: "adjust",
    reply: `${cocktail ? `调整 ${displayName(cocktail)} 时，` : "调整配方时，"}建议：\n${rules.map((rule, index) => `${index + 1}. ${rule}`).join("\n")}\n\n原则是保留“基酒 + 酸 + 甜/苦”的骨架，再小步修正；加冰后的稀释也要计入成品口感。`,
    suggestions: ["把它改成低酒精版本", "给我一版更清爽的精确比例", "记录成一款新配方"],
  };
}

function create(message: string, context: AssistantContext, catalog: CocktailLike[]): AssistantResponse {
  const reference = findCocktail(message, context, catalog) ?? catalog.find((item) => flavorScore(item, mentionedFlavors(message, context.preferences)) > 0) ?? catalog[0];
  const base = context.availableIngredients?.find((item) => /(酒|gin|rum|whisky|whiskey|vodka|tequila)/i.test(item)) ?? reference?.baseSpirit ?? "你喜欢的基酒";
  const template = reference?.nameZh ?? reference?.name ?? "经典 Sour";
  return {
    intent: "create",
    reply: `可以从「${template}」的结构出发做一杯原创：\n\n实验配方\n• ${base} 45 ml\n• 新鲜柑橘汁 20 ml\n• 风味糖浆或利口酒 15 ml\n• 苦精 1 dash（可选）\n\n先加冰摇和并试味。太尖锐就加 2.5 ml 糖，太甜就加 5 ml 酸，香气不足则优先用浸泡、喷香或装饰，不急着增加甜味材料。给它记录基准版、每次只改一个变量，三轮通常就能得到稳定版本。`,
    suggestions: ["按我现有材料细化配方", "帮这杯酒取名", "设计一个低酒精版本"],
  };
}

export function answerCocktailQuestion(message: string, context: AssistantContext = {}): AssistantResponse {
  const cleanMessage = message.trim();
  const catalog = context.cocktails?.length
    ? context.cocktails
    : assistantCatalog.length
      ? assistantCatalog
      : fallbackCocktails;
  const intent = detectIntent(cleanMessage);
  const cocktail = findCocktail(cleanMessage, context, catalog);
  if (intent === "recipe" && cocktail) return recipeReply(cocktail);
  if (intent === "substitute") return substitute(cleanMessage, cocktail);
  if (intent === "adjust") return adjust(cleanMessage, cocktail);
  if (intent === "recommend") return recommend(cleanMessage, context, catalog);
  if (intent === "create") return create(cleanMessage, context, catalog);
  if (cocktail) return recipeReply(cocktail);
  return {
    intent: "general",
    reply: "我是你的 Cocktail Assistant。可以问我某杯酒怎么做、如何调整酸甜和酒感、缺少材料怎么替代，也可以告诉我口味与现有材料，让我推荐或共同开发一杯新酒。",
    suggestions: ["黛绮莉怎么做", "推荐一杯清爽酸口的酒", "没有青柠汁怎么办", "我想自创一杯威士忌鸡尾酒"],
  };
}
