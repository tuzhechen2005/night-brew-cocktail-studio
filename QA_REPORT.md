# 夜酿（Night Brew）独立 QA 验收报告

更新时间：2026-08-14（Asia/Shanghai）

## 验收基线

本报告以用户原始目标为准，而不是以已有实现为准。Web 阶段的硬门槛包括：大规模且可实际使用的鸡尾酒目录、至少 80 条完整且唯一的配方、至少 7 条无酒精配方、主要基酒家族覆盖、助手的做法/调整/替代/创新/推荐五类能力、助手真实检索全库、配方 API 的搜索/过滤/分页、D1 prepared statements、完整品牌首页 SSR、无 starter 占位内容。可安装 PWA App 是 Web 完成后的下一阶段门槛；本轮不把它误报为应用商店原生安装包。

## 当前矩阵

| 范围 | 验收证据 | 状态 |
| --- | --- | --- |
| 配方数量和唯一 ID | `cocktails.length >= 80`、ID Set 等长、`cocktailById` 等长 | 通过 |
| 配方数据完整性 | 中英文名、分类、强度、难度、方法、杯型、装饰、故事、步骤、风味、替代建议、HTTPS 来源、材料用量逐条检查 | 通过 |
| 无酒精覆盖 | `strength === "none"` 共 7 条，且类别明确为 Non-alcoholic | 通过 |
| 主要基酒覆盖 | Gin、Rum、Whiskey、Vodka、Tequila/Agave、Brandy/Cognac | 通过 |
| 助手五类意图 | recipe / adjust / substitute / create / recommend | 通过 |
| 助手全库检索 | 公共 `/api/assistant` 可回答不在旧 fallback 六条中的 Penicillin，并返回威士忌、柠檬、姜等真实配方细节 | 通过 |
| 调整/替代/创新/推荐质量 | 可量化调整、金巴利替代、经典结构原创比例、至少 3 条不重复且来自真实目录的推荐 | 通过 |
| 配方 API | 搜索、category、strength、page、limit、offset、列表/总数/分页元数据，非法分页返回 400 | 通过 |
| D1 repository | 列表、详情、收藏增删、助手对话均使用 `prepare().bind()`；对话批量写入 | 通过 |
| 生产构建 | Node 22 下 `npm run build` | 通过 |
| 页面 SSR | 夜酿/NIGHT BREW、今日一杯、发现配方、搜索、配料柜、AI 调酒师、理性饮酒，且服务端输出至少 80 张配方卡 | 通过 |
| 配方详情交互源 | 材料、做法、AI 调整入口存在 | 通过 |
| 无 starter 标记 | 生产 HTML 与核心页面源码均不含 starter/skeleton/codex-preview 内容 | 通过 |
| PWA/App | standalone manifest、真实 192/512/maskable 图标、布局 metadata、service-worker 注册、API/非 GET 缓存隔离、品牌离线页、安装提示 | 通过 |
| 仓库默认测试入口 | commit `a9df07f` 已删除反向 starter 断言，`npm test` 运行当前产品全量测试 | 通过 |

## 最终结论

当前工作树在 Node 22 下通过生产构建、完整测试和 ESLint：`npm test` 为 **30/30 通过、0 失败、0 跳过**，`npm run lint` 为 **0 error / 0 warning**。PWA 测试已从 deferred gate 切换为真实执行。原有 starter 测试阻断已在 commit `a9df07f` 修复。

## 复现命令

使用 Node 22：

```bash
PATH=/usr/local/n/versions/node/22.21.1/bin:$PATH npm run build
PATH=/usr/local/n/versions/node/22.21.1/bin:$PATH node --test tests/qa-data.test.mjs tests/qa-api-d1.test.mjs tests/qa-assistant.test.mjs tests/qa-ssr.test.mjs
PATH=/usr/local/n/versions/node/22.21.1/bin:$PATH node --test tests/*.test.mjs
PATH=/usr/local/n/versions/node/22.21.1/bin:$PATH npm run lint
PATH=/usr/local/n/versions/node/22.21.1/bin:$PATH node --check public/sw.js
```

第二条为独立 QA 套件；第三条为仓库全量测试；最后两条验证静态质量与 service-worker 语法。
