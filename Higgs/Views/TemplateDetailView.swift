import SwiftUI

struct TemplateDetailView: View {
    let template: Template
    @Environment(\.dismiss) private var dismiss
    @State private var isProcessing: Bool = false

    var body: some View {
        VStack(spacing: 0) {
            // Template Preview
            ZStack {
                RoundedRectangle(cornerRadius: Theme.cardRadius)
                    .fill(
                        LinearGradient(
                            colors: [
                                Color(hex: "#2a2a2a"),
                                Color(hex: "#1a1a1a")
                            ],
                            startPoint: .topLeading,
                            endPoint: .bottomTrailing
                        )
                    )
                    .frame(maxWidth: .infinity)
                    .frame(height: 400)

                VStack(spacing: 16) {
                    Image(systemName: "play.circle.fill")
                        .font(.system(size: 64))
                        .foregroundStyle(Theme.textPrimary.opacity(0.8))

                    Text("Preview")
                        .font(.system(size: 16, weight: .medium))
                        .foregroundStyle(Theme.textSecondary)
                }
            }
            .padding(Theme.paddingMedium)

            // Template Info
            VStack(alignment: .leading, spacing: 16) {
                Text(template.title)
                    .font(.system(size: 24, weight: .bold))
                    .foregroundStyle(Theme.textPrimary)

                HStack(spacing: 16) {
                    Label(template.formattedUseCount + " uses", systemImage: "person.2.fill")
                        .font(.system(size: 14))
                        .foregroundStyle(Theme.textSecondary)

                    Label(template.category.rawValue, systemImage: "tag.fill")
                        .font(.system(size: 14))
                        .foregroundStyle(Theme.textSecondary)
                }

                Divider()
                    .background(Theme.border)

                Text("Create stunning videos with this template. Just upload your image and let the AI do the magic.")
                    .font(.system(size: 14))
                    .foregroundStyle(Theme.textSecondary)
                    .lineSpacing(4)
            }
            .padding(Theme.paddingMedium)

            Spacer()

            // Use Template Button
            VStack {
                Button(action: useTemplate) {
                    HStack {
                        if isProcessing {
                            ProgressView()
                                .tint(Theme.bgPrimary)
                        } else {
                            Image(systemName: "play.fill")
                            Text("Use This Template")
                        }
                    }
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Theme.bgPrimary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(Theme.accentOrange)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                }
            }
            .padding(Theme.paddingMedium)
            .background(Theme.bgSecondary)
        }
        .background(Theme.bgPrimary)
        .navigationTitle("Template")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(Theme.bgPrimary, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
    }

    private func useTemplate() {
        isProcessing = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 1) {
            isProcessing = false
        }
    }
}

#Preview {
    NavigationStack {
        TemplateDetailView(template: Template.mockTemplates[0])
    }
}
