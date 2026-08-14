import SwiftUI

struct RootView: View {
    var body: some View {
        TabView {
            NavigationStack { DiscoverView() }
                .tabItem { Label("发现", systemImage: "sparkles") }
            NavigationStack { FavoritesView() }
                .tabItem { Label("收藏", systemImage: "heart") }
            NavigationStack { PantryView() }
                .tabItem { Label("酒柜", systemImage: "cabinet") }
            NavigationStack { AssistantView() }
                .tabItem { Label("调酒师", systemImage: "wand.and.stars") }
        }
        .tint(AppTheme.gold)
    }
}

