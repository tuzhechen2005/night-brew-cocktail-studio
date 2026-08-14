import SwiftUI
import UIKit

struct CocktailArtwork: View {
    let cocktail: Cocktail
    var height: CGFloat = 220

    private var photo: UIImage? {
        guard let url = Bundle.main.url(forResource: cocktail.id, withExtension: "webp") else { return nil }
        return UIImage(contentsOfFile: url.path)
    }

    private var colors: [Color] {
        let hash = abs(cocktail.id.hashValue)
        let palettes: [[Color]] = [
            [AppTheme.vermilion, Color(red: 0.21, green: 0.08, blue: 0.07)],
            [Color(red: 0.14, green: 0.34, blue: 0.25), AppTheme.ink],
            [Color(red: 0.45, green: 0.27, blue: 0.12), Color(red: 0.16, green: 0.08, blue: 0.05)],
            [Color(red: 0.31, green: 0.19, blue: 0.28), Color(red: 0.10, green: 0.07, blue: 0.12)]
        ]
        return palettes[hash % palettes.count]
    }

    var body: some View {
        ZStack {
            LinearGradient(colors: colors, startPoint: .topLeading, endPoint: .bottomTrailing)
            if let photo {
                Image(uiImage: photo)
                    .resizable()
                    .scaledToFill()
            } else {
                Circle()
                    .fill(AppTheme.gold.opacity(0.12))
                    .frame(width: height * 0.9)
                    .offset(x: height * 0.28, y: -height * 0.2)
                Image(systemName: cocktail.isZeroProof ? "leaf.fill" : "wineglass.fill")
                    .font(.system(size: height * 0.31, weight: .ultraLight))
                    .foregroundStyle(AppTheme.paper.opacity(0.78))
            }
            LinearGradient(colors: [.clear, AppTheme.ink.opacity(0.86)], startPoint: .center, endPoint: .bottom)
            VStack(alignment: .leading) {
                HStack {
                    Text(cocktail.isZeroProof ? "ZERO PROOF" : cocktail.strengthZh.uppercased())
                        .font(.caption2.weight(.bold))
                        .tracking(1.8)
                    Spacer()
                    Image(systemName: "sparkle")
                }
                Spacer()
                Text(cocktail.name)
                    .font(.system(.title2, design: .serif, weight: .medium).italic())
                Text(cocktail.flavorTags.zh.prefix(3).joined(separator: " · "))
                    .font(.caption)
                    .foregroundStyle(AppTheme.paper.opacity(0.72))
            }
            .foregroundStyle(AppTheme.paper)
            .padding(18)
        }
        .frame(height: height)
        .clipShape(RoundedRectangle(cornerRadius: 22, style: .continuous))
        .overlay(RoundedRectangle(cornerRadius: 22).stroke(.white.opacity(0.1)))
    }
}

struct RecipeCard: View {
    let cocktail: Cocktail
    @EnvironmentObject private var library: LibraryStore

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            ZStack(alignment: .topTrailing) {
                CocktailArtwork(cocktail: cocktail, height: 210)
                Button {
                    library.toggleFavorite(cocktail.id)
                } label: {
                    Image(systemName: library.favorites.contains(cocktail.id) ? "heart.fill" : "heart")
                        .font(.body.weight(.semibold))
                        .foregroundStyle(library.favorites.contains(cocktail.id) ? AppTheme.vermilion : AppTheme.paper)
                        .frame(width: 42, height: 42)
                        .background(.ultraThinMaterial, in: Circle())
                }
                .buttonStyle(.plain)
                .padding(12)
                .accessibilityLabel(library.favorites.contains(cocktail.id) ? "取消收藏" : "收藏")
            }
            HStack(alignment: .firstTextBaseline) {
                VStack(alignment: .leading, spacing: 3) {
                    Text(cocktail.nameZh)
                        .font(.system(.title3, design: .serif, weight: .semibold))
                    Text(cocktail.category)
                        .font(.caption)
                        .foregroundStyle(AppTheme.muted)
                }
                Spacer()
                Image(systemName: "arrow.up.right")
                    .foregroundStyle(AppTheme.gold)
            }
        }
        .contentShape(Rectangle())
    }
}

struct Tag: View {
    let text: String
    var selected = false

    var body: some View {
        Text(text)
            .font(.caption.weight(.medium))
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .foregroundStyle(selected ? AppTheme.ink : AppTheme.paper)
            .background(selected ? AppTheme.gold : AppTheme.forest, in: Capsule())
            .overlay(Capsule().stroke(.white.opacity(selected ? 0 : 0.12)))
    }
}

struct ResponsibleDrinkingNote: View {
    var body: some View {
        Label("仅供达到当地法定饮酒年龄的成年人使用 · 理性饮酒，切勿酒后驾驶", systemImage: "exclamationmark.shield")
            .font(.caption2)
            .foregroundStyle(AppTheme.muted)
            .multilineTextAlignment(.leading)
            .padding(.vertical, 12)
    }
}
