"use client";

import { CSSProperties, FormEvent, PointerEvent as ReactPointerEvent, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { cocktails as cocktailDatabase, type Cocktail as CocktailRecord } from "../data/cocktails";

type Cocktail = {
  id: string;
  name: string;
  english: string;
  note: string;
  base: string;
  profile: string[];
  strength: string;
  time: string;
  color: string;
  glass: string;
  ingredients: string[];
  steps: string[];
  image?: string;
  imageAlt: string;
  length: "短饮" | "长饮";
  carbonation: "有气泡" | "无气泡";
  tastes: ("酸爽" | "偏甜" | "苦甜/醇厚")[];
  levels: { acidity: number; sweetness: number; strength: number };
  method: string;
  garnish: string;
  difficulty: string;
  category: string;
  zeroProof: boolean;
  substitutions: string[];
  source: { name: string; url: string };
};

type Preferences = {
  length: "短饮" | "长饮" | "不限";
  carbonation: "有气泡" | "无气泡" | "不限";
  taste: "酸爽" | "偏甜" | "苦甜/醇厚" | "不限";
  strength: "无酒精" | "轻盈" | "中烈" | "烈" | "不限";
};

type ChatMessage = { role: "user" | "assistant"; content: string };

const featuredCocktails: Array<Partial<Cocktail> & Pick<Cocktail, "id" | "imageAlt">> = [
  {
    id: "negroni",
    name: "尼格罗尼",
    english: "NEGRONI",
    note: "苦甜、草本与橙皮油脂，在一块大冰上缓慢展开。",
    base: "金酒",
    profile: ["苦甜", "草本"],
    strength: "烈",
    time: "3 分钟",
    color: "vermilion",
    glass: "古典杯",
    ingredients: ["金酒 30 ml", "金巴利 30 ml", "甜味美思 30 ml", "橙皮 1 片"],
    steps: ["将前三种材料加入装满冰块的搅拌杯。", "搅拌约 20 秒，滤入放有大冰的古典杯。", "挤压橙皮释放精油，饰于杯中。"],
    image: "/cocktails/negroni.webp", imageAlt: "一杯加冰与橙皮装饰的尼格罗尼鸡尾酒",
    length: "短饮", carbonation: "无气泡", tastes: ["苦甜/醇厚"], levels: { acidity: 12, sweetness: 44, strength: 88 },
  },
  {
    id: "gimlet",
    name: "青柠琴蕾",
    english: "GIMLET",
    note: "极简而锋利，酸甜之间留下杜松子的干净尾韵。",
    base: "金酒",
    profile: ["酸爽", "清新"],
    strength: "中烈",
    time: "4 分钟",
    color: "sage",
    glass: "鸡尾酒杯",
    ingredients: ["金酒 60 ml", "新鲜青柠汁 25 ml", "糖浆 15 ml", "青柠皮 1 片"],
    steps: ["将所有液体与冰加入摇壶。", "用力摇和 12 秒。", "双重过滤至冰镇杯中，以青柠皮装饰。"],
    image: "/cocktails/gimlet.webp", imageAlt: "高脚杯中的青柠琴蕾鸡尾酒",
    length: "短饮", carbonation: "无气泡", tastes: ["酸爽"], levels: { acidity: 78, sweetness: 35, strength: 68 },
  },
  {
    id: "old-fashioned",
    name: "古典鸡尾酒",
    english: "OLD FASHIONED",
    note: "波本、糖与苦精的三角结构，是理解平衡的第一课。",
    base: "威士忌",
    profile: ["醇厚", "微甜"],
    strength: "烈",
    time: "5 分钟",
    color: "amber",
    glass: "古典杯",
    ingredients: ["波本威士忌 60 ml", "德梅拉拉糖浆 7.5 ml", "芳香苦精 2 dash", "橙皮 1 片"],
    steps: ["将液体材料加入装有冰块的搅拌杯。", "搅拌至充分冰镇并适度稀释。", "滤入大冰杯，挤压橙皮精油。"],
    image: "/cocktails/old-fashioned.webp", imageAlt: "古典杯中的琥珀色古典鸡尾酒",
    length: "短饮", carbonation: "无气泡", tastes: ["偏甜", "苦甜/醇厚"], levels: { acidity: 5, sweetness: 48, strength: 92 },
  },
  {
    id: "daiquiri",
    name: "代基里",
    english: "DAIQUIRI",
    note: "朗姆的甘蔗香气，被青柠和糖雕刻得明亮利落。",
    base: "朗姆酒",
    profile: ["酸爽", "清新"],
    strength: "中烈",
    time: "4 分钟",
    color: "ivory",
    glass: "碟形杯",
    ingredients: ["白朗姆酒 60 ml", "新鲜青柠汁 25 ml", "糖浆 15 ml"],
    steps: ["冰镇碟形杯。", "将所有材料加冰用力摇和。", "双重过滤至杯中，不加装饰亦可。"],
    image: "/cocktails/daiquiri.webp", imageAlt: "碟形杯中的经典代基里鸡尾酒",
    length: "短饮", carbonation: "无气泡", tastes: ["酸爽"], levels: { acidity: 82, sweetness: 38, strength: 66 },
  },
  {
    id: "espresso-martini",
    name: "浓缩马天尼",
    english: "ESPRESSO MARTINI",
    note: "咖啡的烘烤感托起伏特加，泡沫细密，适合深夜。",
    base: "伏特加",
    profile: ["醇厚", "苦甜"],
    strength: "中烈",
    time: "6 分钟",
    color: "coffee",
    glass: "碟形杯",
    ingredients: ["伏特加 45 ml", "咖啡利口酒 20 ml", "新鲜浓缩咖啡 30 ml", "糖浆 5 ml"],
    steps: ["将热浓缩咖啡与其他材料加入装冰摇壶。", "大力摇和，让空气形成绵密泡沫。", "双重过滤，点缀三颗咖啡豆。"],
    image: "/cocktails/espresso-martini.webp", imageAlt: "带有绵密咖啡泡沫的浓缩马天尼",
    length: "短饮", carbonation: "无气泡", tastes: ["偏甜", "苦甜/醇厚"], levels: { acidity: 8, sweetness: 58, strength: 70 },
  },
  {
    id: "paloma",
    name: "帕洛玛",
    english: "PALOMA",
    note: "葡萄柚的微苦与气泡，让龙舌兰变得轻盈而爽快。",
    base: "龙舌兰",
    profile: ["果香", "清新"],
    strength: "轻盈",
    time: "4 分钟",
    color: "blush",
    glass: "高球杯",
    ingredients: ["龙舌兰酒 45 ml", "葡萄柚汁 45 ml", "青柠汁 15 ml", "苏打水 60 ml", "盐 1 小撮"],
    steps: ["高球杯中加冰与少许盐。", "加入除苏打水外的材料轻搅。", "以苏打水补满，饰以葡萄柚片。"],
    image: "/cocktails/paloma.webp", imageAlt: "高球杯中的粉红葡萄柚帕洛玛鸡尾酒",
    length: "长饮", carbonation: "有气泡", tastes: ["酸爽"], levels: { acidity: 62, sweetness: 30, strength: 35 },
  },
];

const baseNames: Record<string, string> = {
  Gin: "金酒", Whiskey: "威士忌", Bourbon: "威士忌", Scotch: "威士忌",
  Rum: "朗姆酒", Vodka: "伏特加", Tequila: "龙舌兰", Agave: "龙舌兰",
  Mezcal: "梅斯卡尔", Brandy: "白兰地", Pisco: "皮斯科", Cachaça: "卡莎萨",
  Aperitivo: "开胃酒", Sparkling: "起泡酒", Wine: "葡萄酒", Sherry: "雪莉酒",
  Liqueur: "利口酒", "Non-alcoholic": "无酒精", "Multi-spirit": "多基酒",
  "Whiskey & Brandy": "威士忌与白兰地", "Gin & Vodka": "金酒与伏特加",
  "Gin or Vodka": "金酒或伏特加",
};

const glassNames: Record<string, string> = {
  "Old fashioned": "古典杯", "Cocktail glass": "鸡尾酒杯", "Chilled cocktail glass": "冰镇鸡尾酒杯",
  "Highball": "高球杯", "Collins": "柯林斯杯", "Wine glass": "葡萄酒杯", "Champagne flute": "笛形杯",
  "Coupe": "碟形杯", "Shot glass": "子弹杯", "Julep cup": "朱利普杯", "Heatproof mug": "耐热杯",
};

const strengthNames = { none: "无酒精", low: "轻盈", medium: "中烈", high: "烈" } as const;
const timeNames = { easy: "4 分钟", medium: "7 分钟", advanced: "10 分钟" } as const;
const palette = ["vermilion", "sage", "amber", "ivory", "coffee", "blush"];

function stableHash(value: string) {
  return [...value].reduce((hash, character) => ((hash << 5) - hash + character.charCodeAt(0)) | 0, 0);
}

function includesAny(values: string[], needles: string[]) {
  return values.some((value) => needles.some((needle) => value.toLowerCase().includes(needle.toLowerCase())));
}

function formatIngredient(ingredient: CocktailRecord["ingredients"][number]) {
  const amount = ingredient.amountText ?? (ingredient.amountMl ? `${ingredient.amountMl} ml` : "适量");
  return `${ingredient.nameZh} ${amount}${ingredient.optional ? "（可选）" : ""}`;
}

function adaptCocktail(record: CocktailRecord): Cocktail {
  const featured = featuredCocktails.find((item) => item.id === record.id);
  const categoryBase = record.category.split(" / ")[0];
  const base = baseNames[categoryBase] ?? categoryBase;
  const searchable = [...record.flavorTags.zh, ...record.flavorTags.en];
  const ingredientNames = record.ingredients.flatMap((ingredient) => [ingredient.name, ingredient.nameZh]);
  const carbonated = includesAny(ingredientNames, ["soda", "tonic", "ginger ale", "ginger beer", "Champagne", "Prosecco", "sparkling"]);
  const longDrink = /Highball|Collins|Fizz|Tiki|Punch|Julep|Hot|Cobbler|Soda/i.test(`${record.category} ${record.glass}`) || carbonated;
  const tastes: Cocktail["tastes"] = [];
  if (includesAny(searchable, ["酸", "tart", "sour", "citrus", "lime", "lemon"])) tastes.push("酸爽");
  if (includesAny(searchable, ["甜", "sweet", "fruit", "莓", "桃", "vanilla", "cream"])) tastes.push("偏甜");
  if (includesAny(searchable, ["苦", "bitter", "醇厚", "rich", "oak", "coffee", "herbal", "草本"])) tastes.push("苦甜/醇厚");
  if (!tastes.length) tastes.push("苦甜/醇厚");
  const acidity = includesAny(searchable, ["酸", "tart", "sour", "citrus", "lime", "lemon"]) ? 76 : 18;
  const sweetness = includesAny(searchable, ["甜", "sweet", "fruit", "莓", "桃", "vanilla", "cream"]) ? 64 : includesAny(searchable, ["dry", "干爽"]) ? 18 : 38;
  const strength = { none: 0, low: 30, medium: 62, high: 88 }[record.strength];

  return {
    id: record.id,
    name: record.nameZh,
    english: record.name.toUpperCase(),
    note: record.storyZh,
    base,
    profile: record.flavorTags.zh.slice(0, 3),
    strength: strengthNames[record.strength],
    time: timeNames[record.difficulty],
    color: palette[Math.abs(stableHash(record.id)) % palette.length],
    glass: glassNames[record.glass] ?? record.glass,
    ingredients: record.ingredients.map(formatIngredient),
    steps: record.stepsZh,
    image: featured?.image,
    imageAlt: featured?.imageAlt ?? `${record.nameZh}（${record.name}）鸡尾酒插画`,
    length: longDrink ? "长饮" : "短饮",
    carbonation: carbonated ? "有气泡" : "无气泡",
    tastes,
    levels: { acidity, sweetness, strength },
    method: record.method,
    garnish: record.garnish,
    difficulty: record.difficulty === "easy" ? "容易" : record.difficulty === "medium" ? "进阶" : "专业",
    category: record.category,
    zeroProof: record.strength === "none",
    substitutions: record.substitutions,
    source: record.source,
  };
}

const cocktails: Cocktail[] = cocktailDatabase.map(adaptCocktail);
const filters = ["全部", "金酒", "威士忌", "朗姆酒", "伏特加", "龙舌兰", "白兰地", "起泡酒", "无酒精", "清新", "苦甜", "酸爽"];
const pantryOptions = ["金酒", "威士忌", "朗姆酒", "伏特加", "龙舌兰", "白兰地", "干味美思", "红甜味美思", "金巴利", "橙味利口酒", "青柠汁", "柠檬汁", "糖浆", "蜂蜜", "苏打水", "汤力水", "姜汁汽水", "薄荷", "蛋清", "咖啡", "橙汁", "菠萝汁", "椰子奶油", "无酒精金酒"];
const suggestions = ["今晚想喝清爽、低甜的", "没有甜味美思怎么替代？", "用我的酒柜推荐三杯", "帮我设计一杯新酒"];
const preferenceOptions = {
  length: ["不限", "短饮", "长饮"],
  carbonation: ["不限", "有气泡", "无气泡"],
  taste: ["不限", "酸爽", "偏甜", "苦甜/醇厚"],
  strength: ["不限", "无酒精", "轻盈", "中烈", "烈"],
} as const;

function recommendCocktail(preferences: Preferences, seed: number) {
  const scored = cocktails.map((cocktail) => {
    const checks = [
      { active: preferences.length !== "不限", match: cocktail.length === preferences.length, label: cocktail.length },
      { active: preferences.carbonation !== "不限", match: cocktail.carbonation === preferences.carbonation, label: cocktail.carbonation },
      { active: preferences.taste !== "不限", match: preferences.taste === "不限" || cocktail.tastes.includes(preferences.taste), label: cocktail.tastes[0] },
      { active: preferences.strength !== "不限", match: cocktail.strength === preferences.strength, label: cocktail.strength },
    ];
    const active = checks.filter((check) => check.active);
    const matched = active.filter((check) => check.match);
    return { cocktail, score: matched.length, requested: active.length, labels: matched.map((check) => check.label) };
  });
  const bestScore = Math.max(...scored.map((item) => item.score));
  const pool = scored
    .filter((item) => item.score >= Math.max(0, bestScore - 1))
    .sort((a, b) => b.score - a.score);
  return pool[seed % pool.length];
}

function localReply(input: string, pantry: string[]) {
  const text = input.toLowerCase();
  if (text.includes("替代") || text.includes("没有")) return "可以先按风味功能替代：甜味美思可用半量干味美思加少量糖浆，金巴利可换成其他红色苦味开胃酒。每次只换一种材料，并从原量的 ¾ 开始试味。";
  if (text.includes("新酒") || text.includes("设计") || text.includes("自创")) return "从 2:1:1 的酸酒结构开始：基酒 45–60 ml、酸味 20–25 ml、甜味 15–20 ml。先选一个明确主题，再加不超过一种香气元素。告诉我你想表达的季节或场景，我可以继续细化。";
  if (text.includes("清爽") || text.includes("低甜")) return "推荐琴蕾或帕洛玛。把糖浆减到 10 ml，并用更多苏打或更充分的冰镇获得清爽感；不要只靠减糖，适量稀释会让酸味更柔和。";
  if (text.includes("酒柜") || pantry.length) return pantry.length ? `你的酒柜里有${pantry.slice(0, 5).join("、")}。我会优先建议现有材料能完成的配方；从当前组合看，可以先试经典酸酒结构，再根据你有的柑橘调整酸度。` : "先在“我的配料柜”勾选现有材料，我就能按可完成度、缺少材料数量和你的口味来推荐。";
  return "我可以帮你拆解配方、调整酸甜强度、寻找材料替代，或从经典结构出发设计一杯新酒。告诉我你现有的酒、偏好的味道和饮用场景就好。";
}

function PreferenceGroup<T extends string>({ label, values, selected, onSelect }: { label: string; values: readonly T[]; selected: T; onSelect: (value: T) => void }) {
  return <fieldset><legend>{label}</legend><div>{values.map((value) => <button type="button" className={selected === value ? "selected" : ""} aria-pressed={selected === value} onClick={() => onSelect(value)} key={value}>{value}</button>)}</div></fieldset>;
}

function CocktailArtwork({ cocktail }: { cocktail: Cocktail }) {
  const hash = Math.abs(stableHash(cocktail.id));
  const hue = hash % 360;
  const glassClass = /highball|collins|高球|柯林斯/i.test(cocktail.glass)
    ? "tall"
    : /flute|笛形/i.test(cocktail.glass)
      ? "flute"
      : /cocktail|coupe|马天尼|鸡尾酒|碟形/i.test(cocktail.glass)
        ? "stemmed"
        : /mug|杯|tiki/i.test(cocktail.glass) && /mug|朱利普|耐热/i.test(cocktail.glass)
          ? "mug"
          : "rocks";
  const artworkStyle = { "--art-hue": hue, "--art-hue-2": (hue + 48) % 360 } as CSSProperties;
  return <span className="cocktail-art" style={artworkStyle} aria-hidden="true"><span className={`art-glass ${glassClass}`}><i /><b /></span><span className="art-garnish">{hash % 3 === 0 ? "●" : hash % 3 === 1 ? "◒" : "⌁"}</span></span>;
}

export function CocktailStudio() {
  const [activeFilter, setActiveFilter] = useState("全部");
  const [query, setQuery] = useState("");
  const [favorites, setFavorites] = useState<string[]>([]);
  const [pantry, setPantry] = useState<string[]>([]);
  const [storageReady, setStorageReady] = useState(false);
  const [pantryOpen, setPantryOpen] = useState(false);
  const [detail, setDetail] = useState<Cocktail | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [chatBusy, setChatBusy] = useState(false);
  const [visibleCount, setVisibleCount] = useState(18);
  const [preferences, setPreferences] = useState<Preferences>({ length: "不限", carbonation: "不限", taste: "不限", strength: "不限" });
  const [recommendationSeed, setRecommendationSeed] = useState(0);
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: "assistant", content: "晚上好。我是夜酿调酒师。告诉我你的口味、现有材料，或想复刻的那一杯。" },
  ]);
  const chatEnd = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const restore = window.setTimeout(() => {
      try {
        setFavorites(JSON.parse(localStorage.getItem("nightbrew:favorites") || "[]"));
        setPantry(JSON.parse(localStorage.getItem("nightbrew:pantry") || "[]"));
      } catch { /* device storage may be unavailable */ }
      setStorageReady(true);
    }, 0);
    return () => window.clearTimeout(restore);
  }, []);

  useEffect(() => { if (storageReady) localStorage.setItem("nightbrew:favorites", JSON.stringify(favorites)); }, [favorites, storageReady]);
  useEffect(() => { if (storageReady) localStorage.setItem("nightbrew:pantry", JSON.stringify(pantry)); }, [pantry, storageReady]);
  useEffect(() => { chatEnd.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, chatBusy]);
  useEffect(() => {
    const nodes = document.querySelectorAll<HTMLElement>(".reveal");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    }), { threshold: 0.12, rootMargin: "0px 0px -30px" });
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, [activeFilter, query, visibleCount]);
  useEffect(() => {
    const close = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (detail) setDetail(null); else if (chatOpen) setChatOpen(false); else if (pantryOpen) setPantryOpen(false);
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [detail, chatOpen, pantryOpen]);

  const visible = useMemo(() => cocktails.filter((cocktail) => {
    const matchesFilter = activeFilter === "全部" || cocktail.base === activeFilter || cocktail.profile.includes(activeFilter);
    const haystack = `${cocktail.name} ${cocktail.english} ${cocktail.base} ${cocktail.category} ${cocktail.profile.join(" ")} ${cocktail.ingredients.join(" ")} ${cocktail.note} ${cocktail.method} ${cocktail.garnish} ${cocktail.substitutions.join(" ")}`.toLowerCase();
    return matchesFilter && haystack.includes(query.trim().toLowerCase());
  }), [activeFilter, query]);
  const recommendation = useMemo(() => recommendCocktail(preferences, recommendationSeed), [preferences, recommendationSeed]);
  const recommended = recommendation.cocktail;

  const choosePreference = <K extends keyof Preferences>(key: K, value: Preferences[K]) => {
    setPreferences((current) => ({ ...current, [key]: value }));
    setRecommendationSeed(0);
  };

  const moveSpotlight = (event: ReactPointerEvent<HTMLDivElement>) => {
    const bounds = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--spot-x", `${event.clientX - bounds.left}px`);
    event.currentTarget.style.setProperty("--spot-y", `${event.clientY - bounds.top}px`);
  };

  const toggleFavorite = (id: string) => setFavorites((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  const togglePantry = (item: string) => setPantry((current) => current.includes(item) ? current.filter((value) => value !== item) : [...current, item]);

  async function sendMessage(event?: FormEvent, preset?: string) {
    event?.preventDefault();
    const content = (preset ?? chatInput).trim();
    if (!content || chatBusy) return;
    const nextMessages: ChatMessage[] = [...messages, { role: "user", content }];
    setMessages(nextMessages);
    setChatInput("");
    setChatBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: content, context: { availableIngredients: pantry } }),
      });
      if (!response.ok) throw new Error("assistant unavailable");
      const data = await response.json() as Record<string, unknown>;
      const reply = [data.reply, data.answer, data.message, data.content].find((value) => typeof value === "string") as string | undefined;
      if (!reply) throw new Error("empty assistant response");
      setMessages((current) => [...current, { role: "assistant", content: reply }]);
    } catch {
      setMessages((current) => [...current, { role: "assistant", content: localReply(content, pantry) }]);
    } finally {
      setChatBusy(false);
    }
  }

  return (
    <main>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="夜酿首页"><span>夜酿</span><small>NIGHT BREW</small></a>
        <nav aria-label="主导航">
          <a href="#discover">发现配方</a>
          <a href="#today">今日一杯</a>
          <button type="button" onClick={() => setPantryOpen(true)}>配料柜 <span>{pantry.length}</span></button>
        </nav>
        <button className="header-ai" type="button" onClick={() => setChatOpen(true)}><i aria-hidden="true" />问调酒师</button>
      </header>

      <section className="hero" id="top">
        <div className="hero-copy">
          <p className="eyebrow">A FIELD GUIDE TO THE PERFECT POUR · 2026</p>
          <h1>今晚，<br />喝点<span>对的。</span></h1>
          <p className="hero-intro">从 80 杯经典、现代与无酒精配方，到你的独特偏好。探索酒谱、盘点酒柜，和懂风味的 AI 调酒师一起完成每一杯。</p>
          <div className="hero-actions">
            <a className="primary-action" href="#discover">探索酒谱 <span>↘</span></a>
            <button type="button" className="text-action" onClick={() => setChatOpen(true)}>说说你今天的心情 <span>→</span></button>
          </div>
        </div>
        <div className="hero-art" aria-label="一杯琥珀色古典鸡尾酒的抽象图形" role="img">
          <div className="orb orb-one" /><div className="orb orb-two" />
          <div className="glass old-fashioned"><div className="ice-cube" /><div className="drink" /><div className="peel" /></div>
          <p className="art-caption"><span>NO. 01</span> THE OLD FASHIONED<br />酒、糖、苦精与时间</p>
        </div>
        <div className="hero-index"><span>01</span><i /><span>{cocktails.length}</span></div>
      </section>

      <section className="today reveal" id="today">
        <div className="section-kicker"><span>今日一杯</span><small>FRIDAY / 21:30</small></div>
        <div className="today-layout spotlight-card" onPointerMove={moveSpotlight}>
          <button className="today-visual photo-frame" type="button" onClick={() => setDetail(recommended)} aria-label={`查看${recommended.name}配方`}>
            <CocktailArtwork cocktail={recommended} />
            {recommended.image && <Image src={recommended.image} alt={recommended.imageAlt} fill sizes="(max-width: 900px) 88vw, 40vw" priority onError={(event) => event.currentTarget.classList.add("image-failed")} />}
            <span>{recommended.base} · {recommended.glass} · {recommended.time}</span>
          </button>
          <div className="today-copy">
            <p className="specimen">按今天的口味，选一杯真正合适的</p>
            <div className="preference-panel" aria-label="今日一杯偏好选项">
              <PreferenceGroup label="杯型 / 长度" values={preferenceOptions.length} selected={preferences.length} onSelect={(value) => choosePreference("length", value)} />
              <PreferenceGroup label="气泡" values={preferenceOptions.carbonation} selected={preferences.carbonation} onSelect={(value) => choosePreference("carbonation", value)} />
              <PreferenceGroup label="口味" values={preferenceOptions.taste} selected={preferences.taste} onSelect={(value) => choosePreference("taste", value)} />
              <PreferenceGroup label="酒感" values={preferenceOptions.strength} selected={preferences.strength} onSelect={(value) => choosePreference("strength", value)} />
            </div>
            <div className="recommendation-result" aria-live="polite">
              <p className="recommendation-label">今日推荐 · {recommendation.requested === 0 ? "从经典开始" : recommendation.requested === recommendation.score ? "完全合拍" : "最接近你的选择"}</p>
              <h2>{recommended.name}<br /><em>{recommended.english}</em></h2>
              <p>{recommended.note}</p>
              <p className="match-note">{recommendation.requested ? `已匹配 ${recommendation.score}/${recommendation.requested} 项：${recommendation.labels.join(" · ") || "这杯最接近当前组合"}` : `先从 ${recommended.profile.join("、")} 的经典开始；也可以选几个偏好。`}</p>
            </div>
            <div className="taste-scale">
              <span>酸度 <i><b style={{ width: `${recommended.levels.acidity}%` }} /></i></span>
              <span>甜度 <i><b style={{ width: `${recommended.levels.sweetness}%` }} /></i></span>
              <span>酒感 <i><b style={{ width: `${recommended.levels.strength}%` }} /></i></span>
            </div>
            <div className="recommendation-actions"><button type="button" className="recipe-link" onClick={() => setDetail(recommended)}>查看完整配方 <span>↗</span></button><button type="button" className="shuffle-link" onClick={() => setRecommendationSeed((seed) => seed + 1)}>换一杯 ↻</button></div>
          </div>
        </div>
      </section>

      <section className="discover reveal" id="discover">
        <div className="discover-heading">
          <div><p className="eyebrow">THE RECIPE INDEX</p><h2>从一杯经典开始</h2></div>
          <p>收录 {cocktails.length} 杯经典、现代与无酒精配方。按基酒或风味寻找，也可以直接搜索材料。</p>
        </div>
        <div className="toolbar">
          <div className="filters" role="group" aria-label="筛选配方">
            {filters.map((filter) => <button className={activeFilter === filter ? "active" : ""} type="button" key={filter} onClick={() => { setActiveFilter(filter); setVisibleCount(18); }}>{filter}</button>)}
          </div>
          <label className="search"><span className="sr-only">搜索配方或材料</span><input value={query} onChange={(event) => { setQuery(event.target.value); setVisibleCount(18); }} placeholder="搜索酒名或材料" /><i aria-hidden="true" /></label>
        </div>
        <div className="result-summary" aria-live="polite"><span>找到 {visible.length} 杯</span><small>已显示 {Math.min(visibleCount, visible.length)} / {visible.length}</small></div>
        <div className="recipe-grid">
          {visible.map((cocktail, index) => (
            <article className="recipe-card reveal" hidden={index >= visibleCount} style={{ "--delay": `${Math.min(index, 5) * 70}ms` } as CSSProperties} key={cocktail.id}>
              <button type="button" className={`favorite ${favorites.includes(cocktail.id) ? "saved" : ""}`} onClick={() => toggleFavorite(cocktail.id)} aria-label={`${favorites.includes(cocktail.id) ? "取消收藏" : "收藏"}${cocktail.name}`}>{favorites.includes(cocktail.id) ? "♥" : "♡"}</button>
              <button type="button" className={`mini-poster photo-frame glare-hover ${cocktail.color}`} onClick={() => setDetail(cocktail)} aria-label={`查看${cocktail.name}配方`}>
                <CocktailArtwork cocktail={cocktail} />
                {cocktail.image && <Image src={cocktail.image} alt={cocktail.imageAlt} fill sizes="(max-width: 620px) 92vw, (max-width: 900px) 45vw, 29vw" onError={(event) => event.currentTarget.classList.add("image-failed")} />}
                <span className="poster-number">{String(index + 1).padStart(2, "0")}</span>
                {cocktail.zeroProof && <span className="zero-badge">0% ABV</span>}
                <span className="poster-word">{cocktail.english}</span>
              </button>
              <div className="recipe-meta"><div><h3>{cocktail.name}</h3><p>{cocktail.base} · {cocktail.profile.join(" · ")}</p></div><button type="button" onClick={() => setDetail(cocktail)} aria-label={`打开${cocktail.name}`}>↗</button></div>
            </article>
          ))}
          {!visible.length && <div className="empty-state"><b>没有找到这杯酒</b><p>试试更宽泛的材料名，或清除当前筛选。</p><button type="button" onClick={() => { setQuery(""); setActiveFilter("全部"); }}>查看全部 {cocktails.length} 款</button></div>}
        </div>
        {visibleCount < visible.length && <button className="load-more" type="button" onClick={() => setVisibleCount((count) => count + 18)}>再看 18 杯 <span>↓</span></button>}
      </section>

      <section className="assistant-band reveal" aria-labelledby="assistant-title">
        <div><p className="eyebrow">YOUR HOUSE BARTENDER</p><h2 id="assistant-title">不只给配方，<br />更懂怎么<span>调整一杯酒。</span></h2></div>
        <div className="assistant-notes"><p>“我不喜欢太甜，怎么调整？”</p><p>“缺了金巴利，可以换什么？”</p><p>“用茶和威士忌设计一杯新酒。”</p></div>
        <button type="button" onClick={() => setChatOpen(true)}><span className="spark">✦</span><span>开始对话<small>AI 调酒师随时在席</small></span><b>→</b></button>
      </section>

      <footer><a className="brand" href="#top"><span>夜酿</span><small>NIGHT BREW</small></a><p>喝得讲究，也喝得明白。</p><p className="responsible">理性饮酒 · 未成年人请勿饮酒</p></footer>

      {detail && <div className="modal-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null); }}>
        <section className="recipe-detail" role="dialog" aria-modal="true" aria-labelledby="detail-title">
          <button className="close" type="button" onClick={() => setDetail(null)} aria-label="关闭配方">×</button>
          <div className={`detail-art photo-frame ${detail.color}`}><CocktailArtwork cocktail={detail} />{detail.image && <Image src={detail.image} alt={detail.imageAlt} fill sizes="(max-width: 620px) 100vw, 42vw" onError={(event) => event.currentTarget.classList.add("image-failed")} />}<span>{detail.english}</span><small>{detail.glass}</small></div>
          <div className="detail-content">
            <p className="eyebrow">{detail.zeroProof ? "ZERO PROOF" : "CLASSIC FORMULA"} · {detail.time}</p><h2 id="detail-title">{detail.name}</h2><p className="detail-note">{detail.note}</p>
            <div className="detail-tags"><span>{detail.zeroProof ? "无酒精" : detail.base}</span>{detail.profile.map((tag) => <span key={tag}>{tag}</span>)}<span>{detail.strength}</span><span>难度 · {detail.difficulty}</span></div>
            <div className="formula"><div><h3>材料</h3><ul>{detail.ingredients.map((item) => <li key={item}>{item}</li>)}</ul></div><div><h3>做法</h3><ol>{detail.steps.map((step) => <li key={step}>{step}</li>)}</ol></div></div>
            <dl className="recipe-facts"><div><dt>技法</dt><dd>{detail.method}</dd></div><div><dt>杯型</dt><dd>{detail.glass}</dd></div><div><dt>装饰</dt><dd>{detail.garnish}</dd></div></dl>
            {detail.substitutions.length > 0 && <div className="substitution-note"><h3>替代建议</h3>{detail.substitutions.map((item) => <p key={item}>{item}</p>)}</div>}
            <p className="recipe-source">资料来源：<a href={detail.source.url} target="_blank" rel="noreferrer">{detail.source.name} ↗</a></p>
            <div className="detail-actions"><button type="button" className={favorites.includes(detail.id) ? "saved" : ""} onClick={() => toggleFavorite(detail.id)}>{favorites.includes(detail.id) ? "♥ 已收藏" : "♡ 收藏配方"}</button><button type="button" onClick={() => { setDetail(null); setChatOpen(true); setChatInput(`我想调整${detail.name}的配方，`); }}>请 AI 帮我调整 →</button></div>
          </div>
        </section>
      </div>}

      {pantryOpen && <div className="drawer-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPantryOpen(false); }}><aside className="pantry-drawer" role="dialog" aria-modal="true" aria-labelledby="pantry-title"><button className="close" type="button" onClick={() => setPantryOpen(false)} aria-label="关闭配料柜">×</button><p className="eyebrow">MY CABINET</p><h2 id="pantry-title">我的配料柜</h2><p>选中家里现有的材料，AI 推荐时会优先使用它们。选择仅保存在这台设备。</p><div className="pantry-list">{pantryOptions.map((item) => <button type="button" className={pantry.includes(item) ? "selected" : ""} onClick={() => togglePantry(item)} key={item}><i aria-hidden="true">{pantry.includes(item) ? "✓" : "+"}</i>{item}</button>)}</div><button className="pantry-ask" type="button" onClick={() => { setPantryOpen(false); setChatOpen(true); setChatInput("请根据我的酒柜推荐三杯鸡尾酒"); }}>用这些材料问调酒师 →</button></aside></div>}

      <button className={`floating-ai ${chatOpen ? "hidden" : ""}`} type="button" onClick={() => setChatOpen(true)} aria-label="打开 AI 调酒助手"><span>✦</span><i>问调酒师<small>在线</small></i></button>
      <aside className={`chat-panel ${chatOpen ? "open" : ""}`} aria-hidden={!chatOpen} aria-label="AI 调酒助手">
        <header><div><span>✦</span><p><b>夜酿调酒师</b><small><i /> 随时在席</small></p></div><button type="button" onClick={() => setChatOpen(false)} aria-label="关闭聊天">×</button></header>
        <div className="chat-context">已读取配料柜 · {pantry.length} 种材料</div>
        <div className="messages" aria-live="polite">{messages.map((message, index) => <div className={`message ${message.role}`} key={`${message.role}-${index}`}><span>{message.role === "assistant" ? "✦" : "你"}</span><p>{message.content}</p></div>)}{chatBusy && <div className="message assistant"><span>✦</span><p className="typing"><i /><i /><i /></p></div>}<div ref={chatEnd} /></div>
        {messages.length < 3 && <div className="quick-prompts">{suggestions.map((suggestion) => <button type="button" key={suggestion} onClick={() => sendMessage(undefined, suggestion)}>{suggestion}</button>)}</div>}
        <form onSubmit={sendMessage}><label><span className="sr-only">向调酒师提问</span><textarea rows={1} value={chatInput} onChange={(event) => setChatInput(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); sendMessage(); } }} placeholder="问配方、调整或材料替代…" /></label><button type="submit" disabled={!chatInput.trim() || chatBusy} aria-label="发送消息">↑</button></form>
        <p className="chat-disclaimer">建议仅供参考，请理性饮酒</p>
      </aside>
    </main>
  );
}
