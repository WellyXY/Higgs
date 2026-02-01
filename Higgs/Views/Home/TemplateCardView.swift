import SwiftUI

struct TemplateCardView: View {
    let template: Template
    var onTap: () -> Void = {}

    private let cardWidth: CGFloat = 160
    private let aspectRatio: CGFloat = 0.75 // 3:4 ratio (width:height)

    var body: some View {
        Button(action: onTap) {
            VStack(alignment: .leading, spacing: 10) {
                // Thumbnail with avatar overlay
                ZStack(alignment: .topLeading) {
                    // Thumbnail image
                    RoundedRectangle(cornerRadius: 12)
                        .fill(
                            LinearGradient(
                                colors: [
                                    Color(hex: "#3a3a3a"),
                                    Color(hex: "#252525")
                                ],
                                startPoint: .top,
                                endPoint: .bottom
                            )
                        )
                        .frame(width: cardWidth, height: cardWidth / aspectRatio)
                        .overlay(
                            Image(systemName: "photo.fill")
                                .font(.system(size: 32))
                                .foregroundStyle(Theme.textTertiary)
                        )

                    // Creator avatar (if available)
                    if template.creatorAvatarURL != nil {
                        Circle()
                            .fill(
                                LinearGradient(
                                    colors: [Color(hex: "#4a4a4a"), Color(hex: "#3a3a3a")],
                                    startPoint: .topLeading,
                                    endPoint: .bottomTrailing
                                )
                            )
                            .frame(width: 32, height: 32)
                            .overlay(
                                Circle()
                                    .stroke(Theme.bgCard, lineWidth: 2)
                            )
                            .overlay(
                                Image(systemName: "person.fill")
                                    .font(.system(size: 14))
                                    .foregroundStyle(Theme.textSecondary)
                            )
                            .padding(10)
                    }
                }

                // Title - using sans font for card titles
                Text(template.title)
                    .font(Theme.sansFont(size: 15, weight: .medium))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(1)

                // Use count - mono font
                Text(template.formattedUseCount)
                    .font(Theme.monoFont(size: 12, weight: .regular))
                    .foregroundStyle(Theme.textSecondary)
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
    .background(Color.black)
}
