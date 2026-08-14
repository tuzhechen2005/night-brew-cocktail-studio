import SwiftUI

struct DiscoverView: View {
    @EnvironmentObject private var catalog: CocktailStore
    @EnvironmentObject private var library: LibraryStore
    @State private var search = ""
    @State private var filter = "全部"
    @State private var recommendationOffset = 0

    private let filters = ["全部", "无酒精", "清爽", "烈酒感", "入门"]

    private var filtered: [Cocktail] {
        catalog.cocktails.filter { cocktail in
            let matchesSearch = search.isEmpty || cocktail.searchableText.localizedCaseInsensitiveContains(search)
            let matchesFilter: Bool
            switch filter {
            case "无酒精": matchesFilter = cocktail.isZeroProof
            case "清爽": matchesFilter = cocktail.strength == "low" || cocktail.flavorTags.zh.contains(where: { ["清爽", "清新", "气泡", "轻盈"].contains($0) })
            case "烈酒感": matchesFilter = cocktail.strength == "high"
            case "入门": matchesFilter = cocktail.difficulty == "easy"
            default: matchesFilter = true
            }
            return matchesSearch && matchesFilter
        }
    }

    private var today: Cocktail? { library.recommendation(from: catalog.cocktails, offset: recommendationOffset) }

    var body: some View {
        ScrollView {
            LazyVStack(alignment: .leading, spacing: 28) {
                hero
                if let today { TodayRecommendation(cocktail: today, offset: $recommendationOffset) }
                preferencePanel
                catalogSection
                ResponsibleDrinkingNote()
            }
            .padding(.horizontal, 18)
            .padding(.bottom, 32)
        }
        .background(AppTheme.ink.ignoresSafeArea())
        .navigationTitle("Night Brew")
        .navigationBarTitleDisplayMode(.inline)
        .searchable(text: $search, placement: .navigationBarDrawer(displayMode: .always), prompt: "酒名、材料、风味")
        .toolbarColorScheme(.dark, for: .navigationBar)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                NavigationLink {
                    AboutView()
                } label: {
                    Image(systemName: "info.circle")
                        .accessibilityLabel("关于 Night Brew 与图片署名")
                }
            }
        }
    }

    private var hero: some View {
        VStack(alignment: .leading, spacing: 14) {
            Text("COCKTAIL STUDIO · 80 RECIPES")
                .font(.caption2.weight(.bold)).tracking(2.3).foregroundStyle(AppTheme.gold)
            Text("今晚，\n从一杯开始。")
                .font(.system(size: 47, weight: .medium, design: .serif))
                .foregroundStyle(AppTheme.paper)
                .lineSpacing(-3)
            Text("探索经典与现代配方，用你的酒柜和口味生成专属选择。所有配方都可离线查看。")
                .font(.subheadline)
                .foregroundStyle(AppTheme.muted)
                .lineSpacing(5)
        }
        .padding(.top, 12)
    }

    private var preferencePanel: some View {
        VStack(alignment: .leading, spacing: 16) {
            Text("你的今晚")
                .font(.system(.title2, design: .serif, weight: .semibold))
            PreferenceRow(title: "风味", options: ["清爽", "酸爽", "苦甜", "草本", "果味"], selection: $library.preferredFlavor)
            PreferenceRow(title: "强度", options: ["轻盈", "适中", "强劲", "无酒精"], selection: $library.preferredStrength)
            PreferenceRow(title: "基酒", options: ["不限", "Gin", "Whiskey", "Rum", "Vodka", "Tequila"], selection: $library.preferredBase)
        }
        .foregroundStyle(AppTheme.paper)
        .padding(20)
        .background(AppTheme.forest.opacity(0.75), in: RoundedRectangle(cornerRadius: 22))
    }

    private var catalogSection: some View {
        VStack(alignment: .leading, spacing: 18) {
            HStack(alignment: .firstTextBaseline) {
                Text("配方图鉴")
                    .font(.system(.largeTitle, design: .serif, weight: .semibold))
                Spacer()
                Text("\(filtered.count) 杯")
                    .font(.caption).foregroundStyle(AppTheme.muted)
            }
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 8) {
                    ForEach(filters, id: \.self) { item in
                        Button { withAnimation { filter = item } } label: { Tag(text: item, selected: filter == item) }
                    }
                }
            }
            LazyVStack(spacing: 30) {
                ForEach(filtered) { cocktail in
                    NavigationLink(value: cocktail) { RecipeCard(cocktail: cocktail) }
                        .buttonStyle(.plain)
                }
            }
            .navigationDestination(for: Cocktail.self) { RecipeDetailView(cocktail: $0) }
        }
        .foregroundStyle(AppTheme.paper)
    }
}

private struct PhotoCredit: Identifiable {
    let id: String
    let work: String
    let creator: String
    let license: String
    let source: String
    let licenseURL: String?
}

private struct AboutView: View {
    private let credits = [
        PhotoCredit(id: "negroni", work: "Negroni with ingredients", creator: "Achim Schleuning", license: "CC BY-SA 3.0 DE", source: "https://commons.wikimedia.org/wiki/File:Negroni_with_ingredients.jpg", licenseURL: "https://creativecommons.org/licenses/by-sa/3.0/de/deed.en"),
        PhotoCredit(id: "gimlet", work: "The Wicked Gimlet", creator: "anoldent", license: "CC BY-SA 2.0", source: "https://commons.wikimedia.org/wiki/File:The_Wicked_Gimlet_-_Flickr_-_anoldent.jpg", licenseURL: "https://creativecommons.org/licenses/by-sa/2.0/"),
        PhotoCredit(id: "old-fashioned", work: "Oldfashioned-cocktail", creator: "Edcross", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:Oldfashioned-cocktail.png", licenseURL: nil),
        PhotoCredit(id: "daiquiri", work: "Daiquiri-classic", creator: "Jay Hung", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Daiquiri-classic.jpg", licenseURL: "https://creativecommons.org/licenses/by-sa/4.0/"),
        PhotoCredit(id: "espresso-martini", work: "Espresso Martini 01", creator: "Arnaud 25", license: "CC BY-SA 4.0", source: "https://commons.wikimedia.org/wiki/File:Espresso_Martini_01.jpg", licenseURL: "https://creativecommons.org/licenses/by-sa/4.0/"),
        PhotoCredit(id: "paloma", work: "TequilaPaloma", creator: "Antonio Cavallo", license: "Public domain", source: "https://commons.wikimedia.org/wiki/File:TequilaPaloma.JPG", licenseURL: nil)
    ]

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                VStack(alignment: .leading, spacing: 8) {
                    Text("Night Brew")
                        .font(.system(.largeTitle, design: .serif, weight: .semibold))
                    Text("原生离线鸡尾酒图鉴与私人调酒助手。配方建议仅供参考，请遵守当地法律并理性饮酒。")
                        .foregroundStyle(AppTheme.muted)
                        .lineSpacing(4)
                }

                VStack(alignment: .leading, spacing: 16) {
                    Text("图片署名与许可证")
                        .font(.system(.title2, design: .serif, weight: .semibold))
                    Text("以下图片来自 Wikimedia Commons，仅进行了缩放、WebP 转码及界面裁切，没有生成式编辑。")
                        .font(.subheadline)
                        .foregroundStyle(AppTheme.muted)

                    ForEach(credits) { credit in
                        VStack(alignment: .leading, spacing: 6) {
                            Text(credit.work).font(.headline)
                            Text("作者：\(credit.creator) · \(credit.license)")
                                .font(.caption).foregroundStyle(AppTheme.muted)
                            HStack(spacing: 14) {
                                if let sourceURL = URL(string: credit.source) {
                                    Link("查看原图", destination: sourceURL)
                                }
                                if let license = credit.licenseURL, let licenseURL = URL(string: license) {
                                    Link("查看许可证", destination: licenseURL)
                                }
                            }
                            .font(.caption.weight(.semibold))
                            .foregroundStyle(AppTheme.gold)
                        }
                        .padding(16)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .background(AppTheme.forest, in: RoundedRectangle(cornerRadius: 16))
                    }
                }
            }
            .padding(18)
        }
        .background(AppTheme.ink.ignoresSafeArea())
        .foregroundStyle(AppTheme.paper)
        .navigationTitle("关于与署名")
        .navigationBarTitleDisplayMode(.inline)
    }
}

private struct PreferenceRow: View {
    let title: String
    let options: [String]
    @Binding var selection: String

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Text(title).font(.caption).foregroundStyle(AppTheme.muted)
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 7) {
                    ForEach(options, id: \.self) { item in
                        Button { selection = item } label: { Tag(text: item, selected: selection == item) }
                    }
                }
            }
        }
    }
}

private struct TodayRecommendation: View {
    let cocktail: Cocktail
    @Binding var offset: Int

    var body: some View {
        NavigationLink(value: cocktail) {
            VStack(alignment: .leading, spacing: 15) {
                CocktailArtwork(cocktail: cocktail, height: 310)
                HStack(alignment: .top) {
                    VStack(alignment: .leading, spacing: 5) {
                        Text("今日一杯 · PERSONAL PICK")
                            .font(.caption2.weight(.bold)).tracking(1.5).foregroundStyle(AppTheme.gold)
                        Text(cocktail.nameZh)
                            .font(.system(.title, design: .serif, weight: .semibold))
                        Text(cocktail.storyZh)
                            .font(.caption).foregroundStyle(AppTheme.muted).lineLimit(2)
                    }
                    Spacer()
                    Image(systemName: "arrow.up.right.circle.fill").font(.title).foregroundStyle(AppTheme.gold)
                }
            }
            .foregroundStyle(AppTheme.paper)
        }
        .buttonStyle(.plain)
        .contextMenu {
            Button("换一杯", systemImage: "shuffle") { offset += 1 }
        }
        .overlay(alignment: .topTrailing) {
            Button { withAnimation { offset += 1 } } label: {
                Label("换一杯", systemImage: "shuffle")
                    .font(.caption.weight(.semibold))
                    .padding(10)
                    .background(.ultraThinMaterial, in: Capsule())
            }
            .foregroundStyle(AppTheme.paper)
            .padding(14)
        }
    }
}
