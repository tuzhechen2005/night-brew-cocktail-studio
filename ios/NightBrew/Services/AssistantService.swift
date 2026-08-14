import Foundation

struct AssistantReply: Codable, Equatable {
    let reply: String
    var suggestions: [String]

    init(reply: String, suggestions: [String] = []) {
        self.reply = reply
        self.suggestions = suggestions
    }

    private enum CodingKeys: String, CodingKey {
        case reply
        case suggestions
    }

    init(from decoder: Decoder) throws {
        let container = try decoder.container(keyedBy: CodingKeys.self)
        reply = try container.decode(String.self, forKey: .reply)
        suggestions = try container.decodeIfPresent([String].self, forKey: .suggestions) ?? []
    }
}

private struct AssistantRequest: Encodable {
    let message: String
    let context: AssistantContext
}

private struct AssistantContext: Encodable {
    let availableIngredients: [String]
    let preferences: [String]
}

enum AssistantServiceError: Error {
    case invalidResponse
}

struct AssistantService {
    static let endpoint = URL(string: "https://night-brew-cocktail-studio.tuzhechen2005.chatgpt.site/api/assistant")!

    func answer(message: String, pantry: Set<String>, preferences: [String], catalog: [Cocktail]) async -> AssistantReply {
        do {
            var request = URLRequest(url: Self.endpoint)
            request.httpMethod = "POST"
            request.timeoutInterval = 8
            request.setValue("application/json", forHTTPHeaderField: "Content-Type")
            request.setValue("application/json", forHTTPHeaderField: "Accept")
            request.httpBody = try JSONEncoder().encode(AssistantRequest(
                message: message,
                context: AssistantContext(availableIngredients: Array(pantry), preferences: preferences)
            ))
            let (data, response) = try await URLSession.shared.data(for: request)
            guard let http = response as? HTTPURLResponse,
                  (200..<300).contains(http.statusCode),
                  response.mimeType?.lowercased() == "application/json" else {
                throw AssistantServiceError.invalidResponse
            }
            return try JSONDecoder().decode(AssistantReply.self, from: data)
        } catch {
            return LocalMixologist.answer(message: message, pantry: pantry, preferences: preferences, catalog: catalog)
        }
    }
}

enum LocalMixologist {
    private static let substitutions: [(names: [String], options: [String])] = [
        (["金巴利", "Campari"], ["阿佩罗按 1:1 使用，苦度更低、橙香更明显", "其他红色苦味利口酒从原用量的 75% 开始试味", "无酒精版本可用浓红茶加少量西柚皮与糖浆模拟苦甜结构"]),
        (["青柠汁", "青柠", "lime"], ["新鲜柠檬汁按 1:1 使用，再补少量青柠皮香气", "酸度较低的柑橘汁先用原量 80%，试味后补足", "瓶装汁仅作应急，优先降低用量并用新鲜果皮提香"]),
        (["柠檬汁", "柠檬", "lemon"], ["新鲜青柠汁按 1:1 使用，成品会更锐利", "葡萄柚汁搭配少量青柠汁，可得到更柔和的酸苦层次"]),
        (["甜味美思", "甜美思", "sweet vermouth"], ["其他红味美思按 1:1 使用", "波特酒加少量苦精可替代酒体与甜香，但会更果味", "无酒精红味美思可直接等量替换"]),
        (["干味美思", "干美思", "dry vermouth"], ["菲诺雪莉按 1:1 使用，风格更干、更咸鲜", "其他干型强化酒从原用量的 75% 开始试味", "无酒精干味美思可直接等量替换"]),
        (["蛋清", "egg white"], ["鹰嘴豆水按 20–25 ml 替代一枚蛋清", "使用鸡尾酒起泡剂并按产品说明减量", "也可以完全省略，延长摇和时间，但泡沫会更薄"]),
        (["糖浆", "simple syrup"], ["白砂糖与热水按 1:1 溶解，冷却后等量使用", "蜂蜜糖浆从原用量的 75% 开始，香气与甜度都会更明显", "枫糖浆适合威士忌和深色烈酒，先减量约 25%"]),
        (["咖啡利口酒", "coffee liqueur"], ["浓缩咖啡加少量糖浆与朗姆酒，按口味补足甜度", "冷萃咖啡浓缩液加香草糖浆可做低酒精替代"]),
        (["橙味利口酒", "君度", "Cointreau", "triple sec"], ["其他 Triple Sec 按 1:1 使用并留意甜度", "橙汁不宜直接等量替代；可用橙皮糖浆加少量基酒保持香气与结构"]),
        (["苦精", "bitters"], ["同类芳香苦精按 dash 等量替换", "没有苦精时可用柑橘皮油和一小撮香料茶补香，但复杂度会降低"])
    ]

    static func answer(message: String, pantry: Set<String>, preferences: [String], catalog: [Cocktail]) -> AssistantReply {
        let text = message.trimmingCharacters(in: .whitespacesAndNewlines)
        if let cocktail = catalog.first(where: { text.localizedCaseInsensitiveContains($0.name) || text.contains($0.nameZh) }) {
            if text.contains("替") || text.contains("没有") || text.contains("缺") {
                let alternatives = cocktail.substitutions.isEmpty ? ["选择同类别、相近甜度或酒精度的材料，从原用量 75% 开始试味。"] : cocktail.substitutions
                return AssistantReply(reply: "调整 \(cocktail.nameZh) 时可以这样替代：\n\n" + alternatives.enumerated().map { "\($0.offset + 1). \($0.element)" }.joined(separator: "\n") + "\n\n一次只替换一个变量，先少量加入再试味。", suggestions: ["给我更清爽的版本", "按酒柜材料推荐"])
            }
            if text.contains("调整") || text.contains("太甜") || text.contains("太酸") || text.contains("清爽") || text.contains("烈") {
                return adjustment(for: cocktail, message: text)
            }
            return recipe(for: cocktail)
        }

        if text.contains("替") || text.contains("没有") || text.contains("缺") || text.localizedCaseInsensitiveContains("without") {
            return substitution(message: text)
        }

        if text.contains("自创") || text.contains("原创") || text.contains("开发") || text.contains("设计") {
            let base = pantry.first(where: { $0.contains("酒") }) ?? "你喜欢的基酒"
            return AssistantReply(reply: "从经典 Sour 骨架开始做一杯原创：\n\n• \(base) 45 ml\n• 新鲜柑橘汁 20 ml\n• 风味糖浆或利口酒 15 ml\n• 苦精 1 dash（可选）\n\n加冰摇匀后试味。太尖锐加 2.5 ml 糖，太甜加 5 ml 酸；每轮只改一个变量并记录。", suggestions: ["帮这杯酒取名", "设计低酒精版本"])
        }

        if text.contains("推荐") || text.contains("喝什么") || text.contains("来一杯") || text.contains("适合") {
            let matches = ranked(message: text, pantry: pantry, preferences: preferences, catalog: catalog).prefix(3)
            let body = matches.enumerated().map { index, cocktail in
                let owned = cocktail.ingredients.filter { pantry.contains($0.nameZh) || pantry.contains($0.name) }.count
                return "\(index + 1). \(cocktail.nameZh)（\(cocktail.name)）：\(cocktail.flavorTags.zh.prefix(2).joined(separator: "、"))\(pantry.isEmpty ? "" : "，酒柜命中 \(owned) 项")"
            }.joined(separator: "\n")
            return AssistantReply(reply: "今天我会优先推荐：\n\n\(body)\n\n告诉我想要的基酒、酸甜度和酒精强度，我还能继续缩小范围。", suggestions: matches.prefix(2).map { "\($0.nameZh)怎么做" })
        }

        if text.contains("甜") || text.contains("酸") || text.contains("苦") || text.contains("清爽") {
            return AssistantReply(reply: "调整配方时，一次只改变一个变量：糖浆和柑橘汁以 2.5–5 ml 为步长；想更清爽可补 30–60 ml 苏打并稍降甜度；想降低酒感则减少 10–15 ml 基酒。", suggestions: ["推荐一杯清爽酸口", "我想自创一杯"])
        }

        return AssistantReply(reply: "我是离线可用的 Night Brew 调酒师。你可以问我某杯酒怎么做、如何调整酸甜和酒感、缺少材料怎么替代，也可以告诉我口味与酒柜材料，让我推荐或共同开发一杯新酒。", suggestions: ["黛绮莉怎么做", "推荐一杯清爽酸口的酒", "没有金巴利怎么替代", "我想自创一杯威士忌鸡尾酒"])
    }

    private static func substitution(message: String) -> AssistantReply {
        guard let match = substitutions.first(where: { entry in
            entry.names.contains { message.localizedCaseInsensitiveContains($0) }
        }) else {
            return AssistantReply(
                reply: "可以替代，但我需要知道缺少的具体材料，以及你手头有哪些酒、果汁和糖浆。我会优先保持它在配方中的作用：酒体、酸度、甜度、苦度或香气。",
                suggestions: ["没有青柠汁怎么办", "没有金巴利怎么替代", "没有蛋清还能做吗"]
            )
        }
        let ingredient = match.names[0]
        let body = match.options.enumerated().map { "\($0.offset + 1). \($0.element)" }.joined(separator: "\n")
        return AssistantReply(
            reply: "\(ingredient)可以这样替代：\n\n\(body)\n\n先少量加入、试味再补足；酸味材料变化时同步微调糖，利口酒变化时同时留意甜度与酒精度。",
            suggestions: ["按我的酒柜材料推荐", "把替代方案写成精确比例"]
        )
    }

    private static func recipe(for cocktail: Cocktail) -> AssistantReply {
        let ingredients = cocktail.ingredients.map { "• \($0.nameZh) \($0.displayAmount)\($0.optional == true ? "（可选）" : "")" }.joined(separator: "\n")
        let steps = cocktail.stepsZh.enumerated().map { "\($0.offset + 1). \($0.element)" }.joined(separator: "\n")
        return AssistantReply(reply: "\(cocktail.nameZh)（\(cocktail.name)）\n\n材料\n\(ingredients)\n\n做法\n\(steps)\n\n杯型：\(cocktail.glass)；装饰：\(cocktail.garnish)", suggestions: ["根据我的口味调整这杯", "缺材料怎么替代", "推荐风格相近的酒"])
    }

    private static func adjustment(for cocktail: Cocktail, message: String) -> AssistantReply {
        var rules: [String] = []
        if message.contains("甜") { rules.append("糖浆或甜味利口酒每次调整 2.5–5 ml，摇匀后试味。") }
        if message.contains("酸") { rules.append("柑橘汁每次调整 5 ml；减酸时可补 2.5 ml 糖。") }
        if message.contains("烈") { rules.append("基酒减少 10–15 ml，补 20–40 ml 苏打或延长搅拌稀释。") }
        if message.contains("清爽") { rules.append("加入 30–60 ml 冰镇苏打，并略微降低总甜度。") }
        if rules.isEmpty { rules.append("一次只改变一个变量，以 5 ml 为步长试味并记录。") }
        return AssistantReply(reply: "调整 \(cocktail.nameZh) 时：\n\n" + rules.enumerated().map { "\($0.offset + 1). \($0.element)" }.joined(separator: "\n") + "\n\n保留基酒、酸、甜/苦的骨架，也要把加冰后的稀释计入成品。", suggestions: ["把它改成低酒精版本", "给我更清爽的精确比例"])
    }

    private static func ranked(message: String, pantry: Set<String>, preferences: [String], catalog: [Cocktail]) -> [Cocktail] {
        func score(_ cocktail: Cocktail) -> Int {
            var value = cocktail.flavorTags.zh.filter { message.contains($0) || preferences.contains($0) }.count * 4
            value += cocktail.ingredients.filter { pantry.contains($0.nameZh) || pantry.contains($0.name) }.count
            return value
        }
        return catalog.sorted { lhs, rhs in score(lhs) > score(rhs) }
    }
}
