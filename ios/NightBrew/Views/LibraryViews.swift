import SwiftUI

struct FavoritesView: View {
    @EnvironmentObject private var catalog: CocktailStore
    @EnvironmentObject private var library: LibraryStore

    private var favorites: [Cocktail] { catalog.cocktails.filter { library.favorites.contains($0.id) } }

    var body: some View {
        Group {
            if favorites.isEmpty {
                ContentUnavailableView("还没有收藏", systemImage: "heart", description: Text("在配方卡片或详情页点按爱心，把想调的酒留在这里。"))
                    .foregroundStyle(AppTheme.paper)
            } else {
                ScrollView {
                    LazyVStack(spacing: 30) {
                        ForEach(favorites) { cocktail in
                            NavigationLink(value: cocktail) { RecipeCard(cocktail: cocktail) }.buttonStyle(.plain)
                        }
                    }
                    .padding(18)
                }
                .navigationDestination(for: Cocktail.self) { RecipeDetailView(cocktail: $0) }
            }
        }
        .background(AppTheme.ink.ignoresSafeArea())
        .navigationTitle("我的收藏")
    }
}

struct PantryView: View {
    @EnvironmentObject private var catalog: CocktailStore
    @EnvironmentObject private var library: LibraryStore
    @State private var search = ""

    private var ingredients: [String] {
        let all = Set(catalog.cocktails.flatMap { $0.ingredients.map(\.nameZh) })
        return all.filter { search.isEmpty || $0.localizedCaseInsensitiveContains(search) }.sorted()
    }

    private var readyCocktails: [Cocktail] {
        guard !library.pantry.isEmpty else { return [] }
        return catalog.cocktails.filter { cocktail in
            let required = cocktail.ingredients.filter { $0.optional != true && $0.amountMl > 0 }
            return !required.isEmpty && required.allSatisfy { library.pantry.contains($0.nameZh) || library.pantry.contains($0.name) }
        }
    }

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("你的私人酒柜")
                        .font(.system(.largeTitle, design: .serif, weight: .semibold))
                    Text("勾选家中已有材料，推荐和 AI 调酒师会优先考虑它们。")
                        .foregroundStyle(AppTheme.muted).lineSpacing(4)
                    Text("已选 \(library.pantry.count) 项 · 可完整制作 \(readyCocktails.count) 杯")
                        .font(.caption.weight(.bold)).foregroundStyle(AppTheme.gold)
                }
                if !readyCocktails.isEmpty {
                    VStack(alignment: .leading, spacing: 12) {
                        Text("现在就能做").font(.system(.title2, design: .serif, weight: .semibold))
                        ScrollView(.horizontal, showsIndicators: false) {
                            HStack(spacing: 12) {
                                ForEach(readyCocktails.prefix(8)) { cocktail in
                                    NavigationLink(value: cocktail) {
                                        VStack(alignment: .leading) {
                                            CocktailArtwork(cocktail: cocktail, height: 150).frame(width: 190)
                                            Text(cocktail.nameZh).font(.headline)
                                        }
                                    }.buttonStyle(.plain)
                                }
                            }
                        }
                    }
                }
                LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: 10) {
                    ForEach(ingredients, id: \.self) { item in
                        Button { library.togglePantry(item) } label: {
                            HStack {
                                Image(systemName: library.pantry.contains(item) ? "checkmark.circle.fill" : "circle")
                                Text(item).lineLimit(1).minimumScaleFactor(0.75)
                                Spacer(minLength: 0)
                            }
                            .font(.subheadline)
                            .foregroundStyle(library.pantry.contains(item) ? AppTheme.ink : AppTheme.paper)
                            .padding(12)
                            .background(library.pantry.contains(item) ? AppTheme.gold : AppTheme.forest, in: RoundedRectangle(cornerRadius: 12))
                        }
                        .buttonStyle(.plain)
                    }
                }
                ResponsibleDrinkingNote()
            }
            .padding(18)
        }
        .background(AppTheme.ink.ignoresSafeArea())
        .foregroundStyle(AppTheme.paper)
        .navigationTitle("酒柜")
        .searchable(text: $search, prompt: "查找材料")
        .navigationDestination(for: Cocktail.self) { RecipeDetailView(cocktail: $0) }
    }
}

