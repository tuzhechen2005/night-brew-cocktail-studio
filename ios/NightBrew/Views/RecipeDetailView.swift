import SwiftUI

struct RecipeDetailView: View {
    let cocktail: Cocktail
    @EnvironmentObject private var library: LibraryStore

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 24) {
                CocktailArtwork(cocktail: cocktail, height: 380)
                    .containerRelativeFrame(.horizontal)
                header
                facts
                ingredients
                steps
                if !cocktail.substitutions.isEmpty { substitutions }
                source
                ResponsibleDrinkingNote()
            }
            .padding(.horizontal, 18)
            .padding(.bottom, 40)
        }
        .background(AppTheme.ink.ignoresSafeArea())
        .foregroundStyle(AppTheme.paper)
        .navigationTitle(cocktail.nameZh)
        .navigationBarTitleDisplayMode(.inline)
        .toolbar {
            ToolbarItem(placement: .topBarTrailing) {
                Button { library.toggleFavorite(cocktail.id) } label: {
                    Image(systemName: library.favorites.contains(cocktail.id) ? "heart.fill" : "heart")
                }
                .tint(library.favorites.contains(cocktail.id) ? AppTheme.vermilion : AppTheme.gold)
            }
        }
    }

    private var header: some View {
        VStack(alignment: .leading, spacing: 10) {
            Text(cocktail.name.uppercased()).font(.caption.weight(.bold)).tracking(2).foregroundStyle(AppTheme.gold)
            Text(cocktail.nameZh).font(.system(size: 48, weight: .medium, design: .serif))
            Text(cocktail.storyZh).font(.body).foregroundStyle(AppTheme.muted).lineSpacing(5)
            HStack { ForEach(cocktail.flavorTags.zh, id: \.self) { Tag(text: $0) } }
        }
    }

    private var facts: some View {
        HStack(spacing: 0) {
            Fact(title: "强度", value: cocktail.strengthZh)
            Fact(title: "难度", value: cocktail.difficultyZh)
            Fact(title: "杯型", value: cocktail.glass)
        }
        .background(AppTheme.forest, in: RoundedRectangle(cornerRadius: 18))
    }

    private var ingredients: some View {
        VStack(alignment: .leading, spacing: 14) {
            SectionTitle(index: "01", title: "材料")
            ForEach(cocktail.ingredients) { ingredient in
                HStack(alignment: .firstTextBaseline) {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(ingredient.nameZh).font(.body.weight(.medium))
                        Text(ingredient.name).font(.caption2).foregroundStyle(AppTheme.muted)
                    }
                    Spacer()
                    Text(ingredient.displayAmount).font(.body.monospacedDigit()).foregroundStyle(AppTheme.gold)
                    Button { library.togglePantry(ingredient.nameZh) } label: {
                        Image(systemName: library.pantry.contains(ingredient.nameZh) ? "checkmark.circle.fill" : "plus.circle")
                    }
                    .tint(AppTheme.gold)
                }
                Divider().overlay(.white.opacity(0.1))
            }
        }
    }

    private var steps: some View {
        VStack(alignment: .leading, spacing: 16) {
            SectionTitle(index: "02", title: "制作")
            ForEach(Array(cocktail.stepsZh.enumerated()), id: \.offset) { index, step in
                HStack(alignment: .top, spacing: 14) {
                    Text("\(index + 1)").font(.caption.bold()).foregroundStyle(AppTheme.ink)
                        .frame(width: 28, height: 28).background(AppTheme.gold, in: Circle())
                    Text(step).lineSpacing(5)
                }
            }
            Label(cocktail.method, systemImage: "hand.draw").font(.caption).foregroundStyle(AppTheme.muted)
            Label(cocktail.garnish, systemImage: "leaf").font(.caption).foregroundStyle(AppTheme.muted)
        }
    }

    private var substitutions: some View {
        VStack(alignment: .leading, spacing: 12) {
            SectionTitle(index: "03", title: "替代方案")
            ForEach(cocktail.substitutions, id: \.self) { text in
                Text(text).font(.subheadline).lineSpacing(5).padding(16)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .background(AppTheme.vermilion.opacity(0.22), in: RoundedRectangle(cornerRadius: 14))
            }
        }
    }

    private var source: some View {
        Group {
            if let url = URL(string: cocktail.source.url) {
                Link(destination: url) { Label("配方参考：\(cocktail.source.name)", systemImage: "safari") }
                    .font(.caption).foregroundStyle(AppTheme.gold)
            }
        }
    }
}

private struct Fact: View {
    let title: String
    let value: String
    var body: some View {
        VStack(spacing: 5) {
            Text(title).font(.caption2).foregroundStyle(AppTheme.muted)
            Text(value).font(.caption.weight(.semibold)).lineLimit(2).minimumScaleFactor(0.7)
        }
        .frame(maxWidth: .infinity).padding(.vertical, 16)
    }
}

private struct SectionTitle: View {
    let index: String
    let title: String
    var body: some View {
        HStack { Text(index).font(.caption2.bold()).foregroundStyle(AppTheme.gold); Text(title).font(.system(.title2, design: .serif, weight: .semibold)); Spacer() }
    }
}

