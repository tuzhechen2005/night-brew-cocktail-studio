import SwiftUI

private struct ChatMessage: Identifiable, Equatable {
    let id = UUID()
    let role: Role
    let text: String
    enum Role { case user, assistant }
}

struct AssistantView: View {
    @EnvironmentObject private var catalog: CocktailStore
    @EnvironmentObject private var library: LibraryStore
    @State private var messages: [ChatMessage] = [
        ChatMessage(role: .assistant, text: "晚上好。我是你的 Night Brew 调酒师。配方、推荐、替代和原创灵感，即使离线也可以问我。")
    ]
    @State private var suggestions = ["黛绮莉怎么做", "推荐一杯清爽酸口的酒", "没有金巴利怎么替代", "我想自创一杯"]
    @State private var draft = ""
    @State private var isReplying = false
    private let service = AssistantService()

    var body: some View {
        VStack(spacing: 0) {
            contextBar
            ScrollViewReader { proxy in
                ScrollView {
                    LazyVStack(spacing: 16) {
                        ForEach(messages) { message in MessageBubble(message: message).id(message.id) }
                        if isReplying { TypingBubble() }
                    }
                    .padding(16)
                }
                .onChange(of: messages) { _, values in
                    if let last = values.last { withAnimation { proxy.scrollTo(last.id, anchor: .bottom) } }
                }
            }
            if !suggestions.isEmpty { suggestionBar }
            composer
            Text("建议仅供调酒参考 · 请理性饮酒")
                .font(.caption2).foregroundStyle(AppTheme.muted).padding(.bottom, 6)
        }
        .background(AppTheme.ink.ignoresSafeArea())
        .navigationTitle("AI 调酒师")
        .navigationBarTitleDisplayMode(.inline)
    }

    private var contextBar: some View {
        HStack {
            Circle().fill(.green).frame(width: 7, height: 7)
            Text("离线智能已就绪")
            Spacer()
            Text("酒柜 \(library.pantry.count) 项")
        }
        .font(.caption2.weight(.medium)).foregroundStyle(AppTheme.muted)
        .padding(.horizontal, 16).padding(.vertical, 9)
        .background(AppTheme.forest.opacity(0.65))
    }

    private var suggestionBar: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 8) {
                ForEach(suggestions, id: \.self) { suggestion in
                    Button { submit(suggestion) } label: { Tag(text: suggestion) }
                }
            }.padding(.horizontal, 12)
        }.padding(.vertical, 8)
    }

    private var composer: some View {
        HStack(alignment: .bottom, spacing: 10) {
            TextField("问配方、口味或替代…", text: $draft, axis: .vertical)
                .lineLimit(1...4).padding(12)
                .background(AppTheme.forest, in: RoundedRectangle(cornerRadius: 16))
            Button { submit(draft) } label: {
                Image(systemName: "arrow.up").font(.headline).foregroundStyle(AppTheme.ink)
                    .frame(width: 44, height: 44).background(AppTheme.gold, in: Circle())
            }
            .disabled(draft.trimmingCharacters(in: .whitespacesAndNewlines).isEmpty || isReplying)
            .opacity(isReplying ? 0.45 : 1)
        }
        .foregroundStyle(AppTheme.paper).padding(12)
    }

    private func submit(_ raw: String) {
        let message = raw.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !message.isEmpty, !isReplying else { return }
        draft = ""
        suggestions = []
        messages.append(ChatMessage(role: .user, text: message))
        isReplying = true
        Task {
            let result = await service.answer(
                message: message,
                pantry: library.pantry,
                preferences: [library.preferredFlavor, library.preferredStrength, library.preferredBase],
                catalog: catalog.cocktails
            )
            messages.append(ChatMessage(role: .assistant, text: result.reply))
            suggestions = result.suggestions
            isReplying = false
        }
    }
}

private struct MessageBubble: View {
    let message: ChatMessage
    var body: some View {
        HStack(alignment: .top, spacing: 9) {
            if message.role == .user { Spacer(minLength: 48) }
            if message.role == .assistant {
                Image(systemName: "sparkles").foregroundStyle(AppTheme.gold)
                    .frame(width: 30, height: 30).background(AppTheme.forest, in: Circle())
            }
            Text(message.text)
                .font(.subheadline).lineSpacing(5)
                .foregroundStyle(message.role == .user ? AppTheme.ink : AppTheme.paper)
                .padding(14)
                .background(message.role == .user ? AppTheme.gold : AppTheme.forest, in: RoundedRectangle(cornerRadius: 18))
                .textSelection(.enabled)
            if message.role == .assistant { Spacer(minLength: 32) }
        }
    }
}

private struct TypingBubble: View {
    var body: some View {
        HStack {
            ProgressView().tint(AppTheme.gold)
            Text("正在翻配方…").font(.caption).foregroundStyle(AppTheme.muted)
            Spacer()
        }.padding(.horizontal, 8)
    }
}

