# 夜酿 App / PWA

夜酿 Web 端同时是一款可安装的 Progressive Web App。浏览器满足安装条件后，页面会延迟显示轻量安装提示；iPhone / iPad 会显示“分享 → 添加到主屏幕”指引。以 standalone 模式启动后，提示不会再次出现。

## 安装

- Chrome / Edge（桌面及 Android）：等待页面底部出现提示，选择“安装”。也可使用地址栏的安装图标。
- Safari（iPhone / iPad）：点“分享”，再点“添加到主屏幕”。
- 已拒绝提示时，七天后才会重新出现，避免打扰浏览。

## 离线策略

- 首次访问后预缓存首页、离线页、manifest 与 App 图标。
- 页面导航采用 network-first；断网时优先返回已访问过的页面，再回退至首页或离线页。
- 同源的脚本、样式、字体和图片采用 stale-while-revalidate。
- Service Worker 只处理 `GET`；所有 `/api` 请求、`POST` 与其他变更请求完全绕过缓存，因此 AI 对话和其他敏感 API 响应不会被保存。
- 缓存以 `public/sw.js` 内的 `CACHE_VERSION` 版本化。发布资源变化时递增版本即可清理旧缓存。

## 文件

- `public/manifest.webmanifest`：安装信息、主题、图标与快捷入口。
- `public/sw.js`：版本化 App Shell 与安全缓存策略。
- `components/PwaRegistrar.tsx`：在页面加载完成后注册 Service Worker。
- `components/InstallPrompt.tsx`：延迟安装提示与 iOS 指引。
- `app/offline/page.tsx`：无缓存页面可用时的离线回退。
- `public/icons/*.png`：常规、maskable 及 Apple Touch PNG 图标。

## 发布前验证

1. `npm run build`
2. 在 Chrome DevTools → Application 检查 Manifest、Service Workers 和 Cache Storage。
3. 使用 DevTools Offline 模式刷新首页与已访问过的配方页。
4. 确认 `/api/*` 不会出现在 Cache Storage。

Service Worker 需要 HTTPS，`localhost` 开发环境除外。
