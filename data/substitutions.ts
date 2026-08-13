export interface IngredientSubstitution {
  ingredient: string;
  ingredientZh: string;
  alternatives: Array<{
    name: string;
    nameZh: string;
    ratio: string;
    noteZh: string;
  }>;
}

/**
 * 家庭调酒的实用替代规则。替代会改变成品，不应被理解为完全等同；
 * 对商标保护配方（如 Dark 'n' Stormy / Painkiller）尤其如此。
 */
export const ingredientSubstitutions: IngredientSubstitution[] = [
  { ingredient: "gin", ingredientZh: "金酒", alternatives: [
    { name: "non-alcoholic gin", nameZh: "无酒精金酒", ratio: "1:1", noteZh: "保留杜松调性并显著降低酒精度" },
    { name: "vodka + juniper", nameZh: "伏特加加少量杜松子", ratio: "1:1", noteZh: "更中性；杜松子浸泡需克制" },
  ]},
  { ingredient: "bourbon or rye whiskey", ingredientZh: "波本或黑麦威士忌", alternatives: [
    { name: "Canadian whisky", nameZh: "加拿大威士忌", ratio: "1:1", noteZh: "通常更轻柔" },
    { name: "aged rum", nameZh: "陈年朗姆", ratio: "1:1", noteZh: "增加糖蜜与热带香气" },
  ]},
  { ingredient: "white rum", ingredientZh: "白朗姆", alternatives: [
    { name: "lightly aged rum", nameZh: "轻陈朗姆", ratio: "1:1", noteZh: "酒体稍厚、仍适合酸型酒" },
    { name: "cachaça", nameZh: "卡莎萨", ratio: "1:1", noteZh: "更有甘蔗青草气息" },
  ]},
  { ingredient: "tequila", ingredientZh: "龙舌兰", alternatives: [
    { name: "mezcal", nameZh: "梅斯卡尔", ratio: "1:1 或先替换一半", noteZh: "烟熏感明显，建议从半量开始" },
    { name: "sotol", nameZh: "索托尔", ratio: "1:1", noteZh: "更干、更草本" },
  ]},
  { ingredient: "cognac", ingredientZh: "干邑", alternatives: [
    { name: "quality brandy", nameZh: "优质白兰地", ratio: "1:1", noteZh: "最直接且常见的替代" },
    { name: "aged rum", nameZh: "陈年朗姆", ratio: "1:1", noteZh: "会转向香草和糖蜜风味" },
  ]},
  { ingredient: "sweet vermouth", ingredientZh: "甜味美思", alternatives: [
    { name: "another rosso vermouth", nameZh: "其他红味美思", ratio: "1:1", noteZh: "品牌甜苦差异大，可微调苦精" },
    { name: "amontillado sherry + syrup", nameZh: "阿蒙蒂亚雪莉加少量糖浆", ratio: "30 ml + 5 ml", noteZh: "偏干且坚果感更强" },
  ]},
  { ingredient: "dry vermouth", ingredientZh: "干味美思", alternatives: [
    { name: "fino sherry", nameZh: "菲诺雪莉", ratio: "1:1", noteZh: "更咸鲜、更干" },
    { name: "Lillet Blanc", nameZh: "白丽叶", ratio: "1:1", noteZh: "更果香、略甜" },
  ]},
  { ingredient: "Campari", ingredientZh: "金巴利", alternatives: [
    { name: "Select Aperitivo", nameZh: "Select 开胃酒", ratio: "1:1", noteZh: "苦度相近但香料不同" },
    { name: "Aperol", nameZh: "阿佩罗", ratio: "1:1", noteZh: "更甜、更低酒精，需减少甜味组分" },
  ]},
  { ingredient: "orange liqueur", ingredientZh: "橙味利口酒", alternatives: [
    { name: "triple sec", nameZh: "白橙皮酒", ratio: "1:1", noteZh: "清爽直接" },
    { name: "dry curaçao", nameZh: "干型库拉索", ratio: "1:1", noteZh: "更有香料与陈皮感" },
  ]},
  { ingredient: "lime juice", ingredientZh: "青柠汁", alternatives: [
    { name: "lemon juice", nameZh: "柠檬汁", ratio: "1:1 起步", noteZh: "酸感更直、更少青香；按口味补糖" },
  ]},
  { ingredient: "lemon juice", ingredientZh: "柠檬汁", alternatives: [
    { name: "lime juice", nameZh: "青柠汁", ratio: "1:1 起步", noteZh: "风味更尖锐，通常需略增糖" },
  ]},
  { ingredient: "simple syrup", ingredientZh: "糖浆", alternatives: [
    { name: "honey syrup", nameZh: "蜂蜜糖浆", ratio: "1:1", noteZh: "花香更明显，甜度视配比调整" },
    { name: "agave syrup", nameZh: "龙舌兰糖浆", ratio: "约 0.75:1", noteZh: "通常更甜，先少放" },
  ]},
  { ingredient: "egg white", ingredientZh: "蛋清", alternatives: [
    { name: "aquafaba", nameZh: "鹰嘴豆水", ratio: "20–25 ml 替代一枚蛋清", noteZh: "纯素且泡沫稳定；注意豆类过敏" },
    { name: "cocktail foamer", nameZh: "鸡尾酒起泡剂", ratio: "按产品说明", noteZh: "便利但口感与蛋清不同" },
  ]},
  { ingredient: "coffee liqueur", ingredientZh: "咖啡利口酒", alternatives: [
    { name: "espresso + rich syrup", nameZh: "浓缩咖啡加浓糖浆", ratio: "20 ml + 10 ml", noteZh: "降低酒精度并强化咖啡味" },
  ]},
  { ingredient: "ginger beer", ingredientZh: "姜汁啤酒", alternatives: [
    { name: "ginger ale + ginger juice", nameZh: "姜汁汽水加少量鲜姜汁", ratio: "1:1", noteZh: "补足辛辣度；姜汁逐滴添加" },
  ]},
  { ingredient: "orgeat", ingredientZh: "杏仁糖浆", alternatives: [
    { name: "almond syrup", nameZh: "普通杏仁糖浆", ratio: "1:1", noteZh: "缺少橙花层次但结构接近" },
    { name: "sunflower-seed orgeat", nameZh: "葵花籽糖浆", ratio: "1:1", noteZh: "坚果过敏者仍须核对生产环境" },
  ]},
];

export const substitutionByIngredient = new Map(
  ingredientSubstitutions.map((rule) => [rule.ingredient.toLowerCase(), rule]),
);
