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
                    .fill(Theme.bgCard)
                    .frame(maxWidth: .infinity)
                    .frame(height: 400)
                    .overlay(
                        RoundedRectangle(cornerRadius: Theme.cardRadius)
                            .stroke(Theme.border, lineWidth: 1)
                    )

                VStack(spacing: 16) {
                    Image(systemName: "play.circle.fill")
                        .font(.system(size: 64))
                        .foregroundStyle(Theme.textPrimary.opacity(0.8))

                    Text("PREVIEW")
                        .font(Theme.font(Theme.fontSM, weight: .bold))
                        .textCase(.uppercase)
                        .tracking(1.5)
                        .foregroundStyle(Theme.accentGray)
                }
            }
            .padding(Theme.paddingMedium)

            // Template Info
            VStack(alignment: .leading, spacing: 16) {
                Text(template.title)
                    .font(Theme.font(Theme.font2XL, weight: .bold))
                    .foregroundStyle(Theme.textPrimary)

                HStack(spacing: 16) {
                    Label(template.formattedUseCount + " uses", systemImage: "person.2.fill")
                        .font(Theme.font(Theme.fontSM, weight: .regular))
                        .foregroundStyle(Theme.accentGray)

                    Label(template.category.rawValue, systemImage: "tag.fill")
                        .font(Theme.font(Theme.fontSM, weight: .regular))
                        .foregroundStyle(Theme.accentGray)
                }

                Divider()
                    .background(Theme.border)

                Text("Create stunning videos with this template. Just upload your image and let the AI do the magic.")
                    .font(Theme.font(Theme.fontSM, weight: .regular))
                    .foregroundStyle(Theme.accentGray)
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
                            Text("USE THIS TEMPLATE")
                                .font(Theme.font(Theme.fontSM, weight: .bold))
                                .textCase(.uppercase)
                                .tracking(1.5)
                        }
                    }
                    .foregroundStyle(Theme.bgPrimary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(Theme.textPrimary)
                    .clipShape(RoundedRectangle(cornerRadius: Theme.buttonRadius))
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
