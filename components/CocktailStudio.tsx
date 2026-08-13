"use client";

import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { cocktails as cocktailData, type Cocktail as CocktailRecord } from "../data/cocktails";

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
  method: string;
  garnish: string;
  difficulty: string;
  category: string;
  zeroProof: boolean;
  substitutions: string[];
  source: { name: string; url: string };
};

type ChatMessage = { role: "user" | "assistant"; content: string };

const colors = ["vermilion", "sage", "amber", "ivory", "coffee", "blush"] as const;
const strengthLabels = { none: "无酒精", low: "低度", medium: "中度", high: "烈" } as const;
const difficultyLabels = { easy: "容易", medium: "进阶", advanced: "专业" } as const;

function getBase(category: string) {
  if (category.startsWith("Non-alcoholic")) return "无酒精";
  if (/Gin/i.test(category)) return "金酒";
  if (/Whiskey|Scotch/i.test(category)) return "威士忌";
  if (/Rum/i.test(category)) return "朗姆酒";
  if (/Vodka/i.test(category)) return "伏特加";
  if (/Tequila|Agave|Mezcal/i.test(category)) return "龙舌兰";
  if (/Brandy|Cognac/i.test(category)) return "白兰地";
  if (/Wine|Champagne|Sherry/i.test(category)) return "葡萄酒";
  return category.split("/")[0].trim();
}

function formatIngredient(ingredient: CocktailRecord["ingredients"][number]) {
  const quantity = ingredient.amountText ?? (ingredient.amountMl ? `${ingredient.amountMl} ml` : "适量");
  return `${ingredient.nameZh} / ${ingredient.name} · ${quantity}${ingredient.optional ? "（可选）" : ""}`;
}

const cocktails: Cocktail[] = cocktailData.map((item, index) => ({
  id: item.id,
  name: item.nameZh,
  english: item.name.toUpperCase(),
  note: item.storyZh,
  base: getBase(item.category),
  profile: item.flavorTags.zh,
  strength: strengthLabels[item.strength],
  time: item.difficulty === "easy" ? "约 4 分钟" : item.difficulty === "medium" ? "约 7 分钟" : "约 10 分钟",
  color: colors[index % colors.length],
  glass: item.glass,
  ingredients: item.ingredients.map(formatIngredient),
  steps: item.stepsZh,
  method: item.method,
  garnish: item.garnish,
  difficulty: difficultyLabels[item.difficulty],
  category: item.category,
  zeroProof: item.strength === "none",
  substitutions: item.substitutions,
  source: item.source,
}));

const todayCocktail = cocktails.find((cocktail) => cocktail.id === "gimlet") ?? cocktails[0];
const filters = ["全部", "无酒精", "金酒", "威士忌", "朗姆酒", "伏特加", "龙舌兰", "白兰地", "葡萄酒", "清新", "苦甜", "酸爽"];
const pantryOptions = ["金酒", "威士忌", "朗姆酒", "伏特加", "龙舌兰", "白兰地", "干味美思", "红甜味美思", "金巴利", "橙味利口酒", "青柠汁", "柠檬汁", "糖浆", "蜂蜜", "苏打水", "汤力水", "姜汁汽水", "薄荷", "蛋清", "咖啡", "橙汁", "菠萝汁", "椰子奶油", "无酒精金酒"];
const suggestions = ["今晚想喝清爽、低甜的", "没有甜味美思怎么替代？", "用我的酒柜推荐三杯", "帮我设计一杯新酒"];

function localReply(input: string, pantry: string[]) {
  const text = input.toLowerCase();
  if (text.includes("替代") || text.includes("没有")) return "可以先按风味功能替代：甜味美思可用半量干味美思加少量糖浆，金巴利可换成其他红色苦味开胃酒。每次只换一种材料，并从原量的 ¾ 开始试味。";
  if (text.includes("新酒") || text.includes("设计") || text.includes("自创")) return "从 2:1:1 的酸酒结构开始：基酒 45–60 ml、酸味 20–25 ml、甜味 15–20 ml。先选一个明确主题，再加不超过一种香气元素。告诉我你想表达的季节或场景，我可以继续细化。";
  if (text.includes("清爽") || text.includes("低甜")) return "推荐琴蕾或帕洛玛。把糖浆减到 10 ml，并用更多苏打或更充分的冰镇获得清爽感；不要只靠减糖，适量稀释会让酸味更柔和。";
  if (text.includes("酒柜") || pantry.length) return pantry.length ? `你的酒柜里有${pantry.slice(0, 5).join("、")}。我会优先建议现有材料能完成的配方；从当前组合看，可以先试经典酸酒结构，再根据你有的柑橘调整酸度。` : "先在“我的配料柜”勾选现有材料，我就能按可完成度、缺少材料数量和你的口味来推荐。";
  return "我可以帮你拆解配方、调整酸甜强度、寻找材料替代，或从经典结构出发设计一杯新酒。告诉我你现有的酒、偏好的味道和饮用场景就好。";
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
          <p className="hero-intro">从经典比例到你的独特偏好。探索配方、盘点酒柜，和懂风味的 AI 调酒师一起完成每一杯。</p>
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
        <div className="hero-index"><span>01</span><i /><span>{String(cocktails.length).padStart(2, "0")}</span></div>
      </section>

      <section className="today" id="today">
        <div className="section-kicker"><span>今日一杯</span><small>FRIDAY / 21:30</small></div>
        <div className="today-layout">
          <button className="today-visual" type="button" onClick={() => setDetail(todayCocktail)} aria-label={`查看${todayCocktail.name}配方`}>
            <div className="glass coupe"><div className="drink" /><div className="lime" /></div>
            <span>GIN · LIME · SUGAR</span>
          </button>
          <div className="today-copy">
            <p className="specimen">清醒 · 明亮 · 利落</p>
            <h2>青柠琴蕾<br /><em>Gimlet</em></h2>
            <p>如果今天需要一个干净的句号，这杯恰到好处。杜松子的草本气息被新鲜青柠提亮，简单，却藏不住比例的功夫。</p>
            <div className="taste-scale">
              <span>酸度 <i><b style={{ width: "78%" }} /></i></span>
              <span>甜度 <i><b style={{ width: "35%" }} /></i></span>
              <span>酒感 <i><b style={{ width: "68%" }} /></i></span>
            </div>
            <button type="button" className="recipe-link" onClick={() => setDetail(todayCocktail)}>查看完整配方 <span>↗</span></button>
          </div>
        </div>
      </section>

      <section className="discover" id="discover">
        <div className="discover-heading">
          <div><p className="eyebrow">THE RECIPE INDEX</p><h2>从一杯经典开始</h2></div>
          <p>收录 {cocktails.length} 款经典与现代配方，按基酒或风味寻找，也可以直接搜索手边的一种材料。</p>
        </div>
        <div className="toolbar">
          <div className="filters" role="group" aria-label="筛选配方">
            {filters.map((filter) => <button className={activeFilter === filter ? "active" : ""} type="button" key={filter} onClick={() => setActiveFilter(filter)}>{filter}</button>)}
          </div>
          <label className="search"><span className="sr-only">搜索配方或材料</span><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="搜索酒名或材料" /><i aria-hidden="true" /></label>
        </div>
        <div className="result-summary" role="status"><b>{visible.length}</b> 款结果 <span>／ 共 {cocktails.length} 款</span>{query && <span> · 搜索“{query}”</span>}</div>
        <div className="recipe-grid">
          {visible.map((cocktail) => (
            <article className="recipe-card" key={cocktail.id}>
              <button type="button" className={`favorite ${favorites.includes(cocktail.id) ? "saved" : ""}`} onClick={() => toggleFavorite(cocktail.id)} aria-label={`${favorites.includes(cocktail.id) ? "取消收藏" : "收藏"}${cocktail.name}`}>{favorites.includes(cocktail.id) ? "♥" : "♡"}</button>
              <button type="button" className={`mini-poster ${cocktail.color}`} onClick={() => setDetail(cocktail)} aria-label={`查看${cocktail.name}配方`}>
                <span className="poster-number">{String(cocktails.indexOf(cocktail) + 1).padStart(2, "0")}</span>
                {cocktail.zeroProof && <span className="zero-badge">0% ABV</span>}
                <span className="mini-glass"><i /><b /></span>
                <span className="poster-word">{cocktail.english}</span>
              </button>
              <div className="recipe-meta"><div><h3>{cocktail.name}</h3><p>{cocktail.zeroProof ? "无酒精" : cocktail.base} · {cocktail.profile.join(" · ")}</p></div><button type="button" onClick={() => setDetail(cocktail)} aria-label={`打开${cocktail.name}`}>↗</button></div>
            </article>
          ))}
          {!visible.length && <div className="empty-state"><b>没有找到这杯酒</b><p>试试更宽泛的材料名，或清除当前筛选。</p><button type="button" onClick={() => { setQuery(""); setActiveFilter("全部"); }}>查看全部 {cocktails.length} 款</button></div>}
        </div>
      </section>

      <section className="assistant-band" aria-labelledby="assistant-title">
        <div><p className="eyebrow">YOUR HOUSE BARTENDER</p><h2 id="assistant-title">不只给配方，<br />更懂怎么<span>调整一杯酒。</span></h2></div>
        <div className="assistant-notes"><p>“我不喜欢太甜，怎么调整？”</p><p>“缺了金巴利，可以换什么？”</p><p>“用茶和威士忌设计一杯新酒。”</p></div>
        <button type="button" onClick={() => setChatOpen(true)}><span className="spark">✦</span><span>开始对话<small>AI 调酒师随时在席</small></span><b>→</b></button>
      </section>

      <footer><a className="brand" href="#top"><span>夜酿</span><small>NIGHT BREW</small></a><p>喝得讲究，也喝得明白。</p><p className="responsible">理性饮酒 · 未成年人请勿饮酒</p></footer>

      {detail && <div className="modal-layer" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setDetail(null); }}>
        <section className="recipe-detail" role="dialog" aria-modal="true" aria-labelledby="detail-title">
          <button className="close" type="button" onClick={() => setDetail(null)} aria-label="关闭配方">×</button>
          <div className={`detail-art ${detail.color}`}><span>{detail.english}</span><div className="glass detail-glass"><div className="drink" /></div><small>{detail.glass}</small></div>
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
