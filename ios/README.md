# Night Brew iOS

原生 SwiftUI App（最低 iOS 17），不是 WebView 套壳。内含 80 杯离线配方、发现与筛选、详情、收藏、酒柜、偏好推荐，以及可离线降级的 AI 调酒师。

## 在 Xcode 中运行

1. 打开 `NightBrew.xcodeproj`。
2. 选择 `NightBrew` scheme 和任意 iPhone 模拟器。
3. 点击 Run（`⌘R`）。

命令行验证：

```sh
xcodebuild -project NightBrew.xcodeproj -scheme NightBrew -sdk iphonesimulator -configuration Debug build CODE_SIGNING_ALLOWED=NO
xcodebuild -project NightBrew.xcodeproj -scheme NightBrew -sdk iphonesimulator -configuration Release build CODE_SIGNING_ALLOWED=NO
xcodebuild test -project NightBrew.xcodeproj -scheme NightBrew -sdk iphonesimulator -destination 'platform=iOS Simulator,name=iPhone 17 Pro' CODE_SIGNING_ALLOWED=NO
```

真机运行需要在 Xcode 的 Signing & Capabilities 中选择自己的 Apple Developer Team。正式上架前还需填写唯一 Bundle ID、商店隐私信息、截图与年龄分级。

