import SwiftUI

struct TemplateCardView: View {
    let template: Template
    var onTap: () -> Void = {}

    private let cardWidth: CGFloat = 160
    private let aspectRatio: CGFloat = 0.75 // 3:4 ratio

    var body: some View {
        Button(action: onTap) {
            VStack(alignment: .leading, spacing: 10) {
                // Thumbnail with avatar overlay
                ZStack(alignment: .topLeading) {
                    // Thumbnail image
                    RoundedRectangle(cornerRadius: 12)
                        .fill(Theme.bgCard)
                        .frame(width: cardWidth, height: cardWidth / aspectRatio)
                        .overlay(
                            RoundedRectangle(cornerRadius: 12)
                                .stroke(Theme.border, lineWidth: 1)
                        )
                        .overlay(
                            Image(systemName: "photo.fill")
                                .font(.system(size: 32))
                                .foregroundStyle(Theme.textSecondary)
                        )

                    // Creator avatar (if available)
                    if template.creatorAvatarURL != nil {
                        Circle()
                            .fill(Theme.bgCard)
                            .frame(width: 32, height: 32)
                            .overlay(
                                Circle()
                                    .stroke(Theme.border, lineWidth: 2)
                            )
                            .overlay(
                                Image(systemName: "person.fill")
                                    .font(.system(size: 14))
                                    .foregroundStyle(Theme.accentGray)
                            )
                            .padding(10)
                    }
                }

                // Title
                Text(template.title)
                    .font(Theme.font(Theme.fontSM, weight: .medium))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(1)

                // Use count
                Text(template.formattedUseCount)
                    .font(Theme.font(Theme.fontXS, weight: .regular))
                    .foregroundStyle(Theme.accentGray)
            }
            .frame(width: cardWidth)
        }
        .buttonStyle(.plain)
    }
}

#Preview {
    HStack(spacing: 12) {
        TemplateCardView(template: Template.mockTemplates[0])
        TemplateCardView(template: Template.mockTemplates[2])
    }
    .padding()
    .background(Theme.bgPrimary)
}
