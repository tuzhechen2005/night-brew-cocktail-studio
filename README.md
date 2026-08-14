# Night Brew · 夜酿

一个同时提供 Web/PWA 与原生 iOS 版本的私人鸡尾酒工作室。项目内置 80 款经典与现代配方、搜索筛选、收藏、家庭酒柜、口味推荐和调酒助手。

## 原生 iOS App

iOS 版使用 SwiftUI 与 Xcode 开发，不含 WebView，最低支持 iOS 17。配方、收藏、酒柜和助手基础能力均可离线使用。

1. 使用 Xcode 打开 [`ios/NightBrew.xcodeproj`](ios/NightBrew.xcodeproj)。
2. 选择 `NightBrew` scheme 与任意 iPhone 模拟器。
3. 按 `⌘R` 运行。

真机运行需要在 Xcode 的 Signing & Capabilities 中选择自己的 Apple Developer Team。更多信息见 [`ios/README.md`](ios/README.md)。

命令行验证：

```bash
xcodebuild test \
  -project ios/NightBrew.xcodeproj \
  -scheme NightBrew \
  -destination 'platform=iOS Simulator,name=iPhone 17 Pro' \
  CODE_SIGNING_ALLOWED=NO
```

## Web / PWA

要求 Node.js `>=22.13.0`：

```bash
npm install
npm run dev
```

打开终端提示的本地地址即可开发。生产验证：

```bash
npm test
npm run lint
npm run build
```

## 主要能力

- 80 款鸡尾酒与无酒精配方，包含材料、比例、步骤、杯型、装饰和替代建议
- 中英文搜索、风味/强度/难度筛选与今日推荐
- 收藏与家庭酒柜本地持久化
- 调酒助手：配方问答、酸甜和酒感调整、缺料替代、按偏好推荐、原创配方构思
- iOS 原生离线数据与本地助手降级
- PWA 安装、离线页面与安全缓存策略

## 项目结构

- `app/`、`components/`：Web/PWA 界面与 API
- `data/`、`lib/cocktails/`：配方与助手知识库
- `ios/`：SwiftUI 原生 iOS 工程、资源与 XCTest
- `tests/`：Web/API/PWA 验收测试
- `research/`：配方来源与视觉研究

调酒建议仅供参考。请遵守当地法律并理性饮酒。
