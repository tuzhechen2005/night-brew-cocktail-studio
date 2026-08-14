import XCTest
@testable import NightBrew

final class NightBrewTests: XCTestCase {
    func testBundledCatalogHasExpectedCoverage() throws {
        let bundle = Bundle(for: NightBrewTests.self)
        guard let url = bundle.url(forResource: "cocktails", withExtension: "json") else {
            return XCTFail("cocktails.json should be included in the test bundle")
        }
        let cocktails = try JSONDecoder().decode([Cocktail].self, from: Data(contentsOf: url))
        XCTAssertEqual(cocktails.count, 80)
        XCTAssertTrue(cocktails.contains(where: { $0.id == "negroni" }))
        XCTAssertTrue(cocktails.contains(where: \.isZeroProof))
        XCTAssertTrue(cocktails.allSatisfy { !$0.ingredients.isEmpty && !$0.stepsZh.isEmpty })
    }

    func testLocalAssistantReturnsRecipeOffline() throws {
        let url = try XCTUnwrap(Bundle(for: NightBrewTests.self).url(forResource: "cocktails", withExtension: "json"))
        let cocktails = try JSONDecoder().decode([Cocktail].self, from: Data(contentsOf: url))
        let result = LocalMixologist.answer(message: "内格罗尼怎么做", pantry: [], preferences: [], catalog: cocktails)
        XCTAssertTrue(result.reply.contains("金酒"))
        XCTAssertTrue(result.reply.contains("30 ml"))
    }

    func testLocalAssistantSuggestsNamedSubstitution() {
        let result = LocalMixologist.answer(message: "没有金巴利怎么替代", pantry: [], preferences: [], catalog: [])
        XCTAssertTrue(result.reply.contains("阿佩罗"))
        XCTAssertTrue(result.reply.contains("金巴利"))
    }

    func testAssistantResponseAllowsMissingSuggestions() throws {
        let data = try XCTUnwrap(#"{"reply":"今晚喝一杯黛绮莉"}"#.data(using: .utf8))
        let response = try JSONDecoder().decode(AssistantReply.self, from: data)
        XCTAssertEqual(response.reply, "今晚喝一杯黛绮莉")
        XCTAssertEqual(response.suggestions, [])
    }

    @MainActor
    func testLibraryPersistsFavoritesAndPantry() throws {
        let suite = "NightBrewTests.\(UUID().uuidString)"
        let defaults = try XCTUnwrap(UserDefaults(suiteName: suite))
        defer { defaults.removePersistentDomain(forName: suite) }
        let store = LibraryStore(defaults: defaults)
        store.toggleFavorite("negroni")
        store.togglePantry("金酒")
        let restored = LibraryStore(defaults: defaults)
        XCTAssertTrue(restored.favorites.contains("negroni"))
        XCTAssertTrue(restored.pantry.contains("金酒"))
    }
}
