# 鸡尾酒配方数据来源与编辑说明

更新日期：2026-08-14

## 主要来源

1. International Bartenders Association（IBA），Official Cocktail List 及 All Cocktails
   - https://iba-world.com/cocktails/
   - https://iba-world.com/cocktails/all-cocktails/
   - IBA 说明其官方清单用于收录与标准化全球酒吧常见配方；本项目以它作为 IBA 状态、标准原料与技法的首要依据。
2. IBA 单品页（用于抽查具体公制用量、技法及装饰）
   - Negroni: https://iba-world.com/iba-cocktail/negroni/
   - Old Fashioned: https://iba-world.com/iba-cocktail/old-fashioned/
   - Mojito: https://iba-world.com/iba-cocktail/mojito/
   - Paloma: https://iba-world.com/iba-cocktail/paloma/
   - Zombie: https://iba-world.com/iba-cocktail/zombie/
   - Remember the Maine（结构交叉核对）: https://iba-world.com/iba-cocktail/remember-the-maine/
3. Difford's Guide，Cocktail Directory / Hall of Fame
   - https://www.diffordsguide.com/cocktails
   - https://www.diffordsguide.com/cocktails/search?na=1&s=1&sid=3
   - 用于非 IBA 经典、现代经典、常见比例和历史背景的交叉核对。
4. Difford's Guide 单品页
   - Oaxaca Old-Fashioned: https://www.diffordsguide.com/cocktails/recipe/3003/oaxaca-old-fashioned
   - Painkiller: https://www.diffordsguide.com/cocktails/recipe/1454/painkiller
5. Liquor.com，经典与无酒精配方资料
   - Classics: https://www.liquor.com/classic-cocktails-4779424
   - Nonalcoholic Drinks: https://www.liquor.com/nonalcoholic-drinks-4779418
   - Best Non-Alcoholic Cocktails: https://www.liquor.com/non-alcoholic-cocktail-recipes-7093067
   - Best Mocktails: https://www.liquor.com/best-mocktail-recipes-5086434
   - Shirley Temple: https://www.liquor.com/recipes/shirley-temple/

## 数据编辑口径

- `data/cocktails.ts` 是一杯份、毫升制的实用数据库。液体以 ml 表示；片、枝、滴、茶匙、方糖等无法诚实换算为 ml 的原料使用 `amountMl: 0`，并在 `amountText` 中保留可操作数量。
- 鸡尾酒没有永远唯一的比例。同名酒会因时代、酒吧、原料强度与地域形成不同版本；本库优先采用 IBA 标准或权威资料中适合家庭制作的常见平衡版本。
- `ibaStatus` 依据检索时 IBA 在线清单的分类语义。IBA 会更新清单，产品应在未来版本升级时重新核验。
- 故事、步骤和风味标签均为本项目的中文概括，不是来源网页的逐句翻译。
- `substitutions` 是风味方向建议，不声称替代品与原料等同。替代后应重新品尝并微调酸甜、稀释和苦度。
- 含蛋、奶、坚果、亚硫酸盐或 Worcestershire sauce（可能含鱼）的配方，应由产品层提供过敏原提示。酒精饮品需面向法定饮酒年龄用户并提示负责任饮用。

## 合理使用与事实性信息

配方中的原料名称、数量、杯型和基础技法属于简短的事实性信息。本项目没有复制来源的长篇说明、品鉴文字、照片或视频；历史文字均经过压缩改写，并保留来源链接供读者核验和进一步阅读。品牌或商标保护名称（例如 Dark 'n' Stormy、Painkiller）在数据里附有使用提醒。
