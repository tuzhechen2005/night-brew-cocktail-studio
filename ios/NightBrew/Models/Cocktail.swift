import Foundation
import SwiftUI

struct CocktailIngredient: Codable, Hashable, Identifiable {
    let name: String
    let nameZh: String
    let amountMl: Double
    let amountText: String?
    let optional: Bool?

    var id: String { "\(name)-\(amountMl)-\(amountText ?? "")" }
    var displayAmount: String {
        if let amountText, !amountText.isEmpty { return amountText }
        if amountMl == 0 { return "适量" }
        return amountMl.rounded() == amountMl ? "\(Int(amountMl)) ml" : "\(amountMl.formatted()) ml"
    }
}

struct CocktailSource: Codable, Hashable {
    let name: String
    let url: String
}

struct FlavorTags: Codable, Hashable {
    let en: [String]
    let zh: [String]
}

struct Cocktail: Codable, Hashable, Identifiable {
    let id: String
    let name: String
    let nameZh: String
    let category: String
    let ibaStatus: String
    let ingredients: [CocktailIngredient]
    let method: String
    let glass: String
    let garnish: String
    let stepsZh: [String]
    let flavorTags: FlavorTags
    let strength: String
    let difficulty: String
    let storyZh: String
    let substitutions: [String]
    let source: CocktailSource

    var isZeroProof: Bool { strength == "none" }
    var strengthZh: String {
        ["none": "无酒精", "low": "轻盈", "medium": "适中", "high": "强劲"][strength] ?? strength
    }
    var difficultyZh: String {
        ["easy": "入门", "medium": "进阶", "advanced": "挑战"][difficulty] ?? difficulty
    }
    var spiritFamily: String { category.components(separatedBy: " /").first ?? category }
    var searchableText: String {
        ([name, nameZh, category, storyZh] + flavorTags.zh + flavorTags.en + ingredients.flatMap { [$0.name, $0.nameZh] })
            .joined(separator: " ").lowercased()
    }
}

enum AppTheme {
    static let ink = Color(red: 0.035, green: 0.105, blue: 0.083)
    static let forest = Color(red: 0.075, green: 0.20, blue: 0.15)
    static let paper = Color(red: 0.94, green: 0.90, blue: 0.82)
    static let vermilion = Color(red: 0.62, green: 0.18, blue: 0.12)
    static let gold = Color(red: 0.91, green: 0.60, blue: 0.29)
    static let muted = Color(red: 0.50, green: 0.57, blue: 0.52)
}

