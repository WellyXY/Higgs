import SwiftUI

struct CreateNewCard: View {
    var onTap: () -> Void = {}

    var body: some View {
        Button(action: onTap) {
            HStack(spacing: 0) {
                // Left content
                HStack(spacing: 12) {
                    // Sparkle icon
                    Image(systemName: "sparkle")
                        .font(.system(size: 20, weight: .medium))
                        .foregroundStyle(Theme.textPrimary)

                    VStack(alignment: .leading, spacing: 4) {
                        Text("Create New")
                            .font(Theme.monoFont(size: 16, weight: .semibold))
                            .foregroundStyle(Theme.textPrimary)

                        Text("Start from images, video or text")
                            .font(Theme.sansFont(size: 13, weight: .regular))
                            .foregroundStyle(Theme.textSecondary)
                    }
                }

                Spacer()

                // Right illustration placeholder
                ZStack {
                    RoundedRectangle(cornerRadius: 12)
                        .fill(
                            LinearGradient(
                                colors: [
                                    Color(hex: "#3a3a3a"),
                                    Color(hex: "#2a2a2a")
                                ],
                                startPoint: .topLeading,
                                endPoint: .bottomTrailing
                            )
                        )
                        .frame(width: 100, height: 70)

                    Image(systemName: "paintpalette.fill")
                        .font(.system(size: 28))
                        .foregroundStyle(Theme.accentOrange.opacity(0.7))
                }
            }
            .padding(.leading, 16)
            .padding(.trailing, 8)
            .padding(.vertical, 12)
            .background(Theme.bgCard)
            .clipShape(RoundedRectangle(cornerRadius: 16))
            .overlay(
                RoundedRectangle(cornerRadius: 16)
                    .stroke(Theme.border, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
        .padding(.horizontal, Theme.paddingMedium)
    }
}

#Preview {
    CreateNewCard()
        .background(Color.black)
}
