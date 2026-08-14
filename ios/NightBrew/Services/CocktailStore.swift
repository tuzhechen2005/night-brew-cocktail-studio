import Foundation

@MainActor
final class CocktailStore: ObservableObject {
    @Published private(set) var cocktails: [Cocktail] = []
    @Published private(set) var loadingError: String?

    init(bundle: Bundle = .main) {
        do {
            guard let url = bundle.url(forResource: "cocktails", withExtension: "json") else {
                throw CocoaError(.fileNoSuchFile)
            }
            let decoder = JSONDecoder()
            cocktails = try decoder.decode([Cocktail].self, from: Data(contentsOf: url))
        } catch {
            loadingError = "离线配方库载入失败：\(error.localizedDescription)"
        }
    }

    func cocktail(id: String) -> Cocktail? { cocktails.first { $0.id == id } }
}

@MainActor
final class LibraryStore: ObservableObject {
    @Published private(set) var favorites: Set<String> { didSet { save(favorites, key: Keys.favorites) } }
    @Published private(set) var pantry: Set<String> { didSet { save(pantry, key: Keys.pantry) } }
    @Published var preferredFlavor: String { didSet { defaults.set(preferredFlavor, forKey: Keys.flavor) } }
    @Published var preferredStrength: String { didSet { defaults.set(preferredStrength, forKey: Keys.strength) } }
    @Published var preferredBase: String { didSet { defaults.set(preferredBase, forKey: Keys.base) } }

    private let defaults: UserDefaults
    private enum Keys {
        static let favorites = "nightbrew.favorites"
        static let pantry = "nightbrew.pantry"
        static let flavor = "nightbrew.preference.flavor"
        static let strength = "nightbrew.preference.strength"
        static let base = "nightbrew.preference.base"
    }

    init(defaults: UserDefaults = .standard) {
        self.defaults = defaults
        favorites = Set(defaults.stringArray(forKey: Keys.favorites) ?? [])
        pantry = Set(defaults.stringArray(forKey: Keys.pantry) ?? [])
        preferredFlavor = defaults.string(forKey: Keys.flavor) ?? "清爽"
        preferredStrength = defaults.string(forKey: Keys.strength) ?? "适中"
        preferredBase = defaults.string(forKey: Keys.base) ?? "不限"
    }

    func toggleFavorite(_ id: String) {
        if favorites.contains(id) { favorites.remove(id) } else { favorites.insert(id) }
    }

    func togglePantry(_ ingredient: String) {
        if pantry.contains(ingredient) { pantry.remove(ingredient) } else { pantry.insert(ingredient) }
    }

    func recommendation(from cocktails: [Cocktail], offset: Int = 0) -> Cocktail? {
        let ranked = cocktails.map { cocktail -> (Cocktail, Int) in
            var score = 0
            if preferredBase == "不限" || cocktail.category.localizedCaseInsensitiveContains(preferredBase) { score += 4 }
            if preferredStrength == cocktail.strengthZh { score += 3 }
            if cocktail.flavorTags.zh.contains(where: { $0.contains(preferredFlavor) || preferredFlavor.contains($0) }) { score += 5 }
            let available = cocktail.ingredients.filter { pantry.contains($0.nameZh) || pantry.contains($0.name) }.count
            score += min(available, 3)
            return (cocktail, score)
        }.sorted { lhs, rhs in lhs.1 == rhs.1 ? lhs.0.id < rhs.0.id : lhs.1 > rhs.1 }
        guard !ranked.isEmpty else { return nil }
        return ranked[offset % min(12, ranked.count)].0
    }

    private func save(_ value: Set<String>, key: String) { defaults.set(Array(value).sorted(), forKey: key) }
}

