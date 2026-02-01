import SwiftUI

enum Theme {
    // MARK: - Colors
    static let bgPrimary = Color.black
    static let bgCard = Color(hex: "#111111")
    static let bgCardAlt = Color(hex: "#1a1a1a")
    static let bgSecondary = Color(hex: "#0a0a0a")

    static let textPrimary = Color.white
    static let textSecondary = Color(hex: "#9a9a9a")
    static let textTertiary = Color(hex: "#666666")
    static let accentGray = Color(hex: "#cbcbcb")

    static let accentOrange = Color(hex: "#FF6B00")
    static let accentGreen = Color(hex: "#4CAF50")

    static let border = Color(hex: "#333333")
    static let borderLight = Color.white.opacity(0.1)
    static let bgOverlay = Color.white.opacity(0.05)

    // MARK: - Dimensions
    static let cardRadius: CGFloat = 16
    static let buttonRadius: CGFloat = 20
    static let smallRadius: CGFloat = 8

    // MARK: - Spacing
    static let paddingSmall: CGFloat = 8
    static let paddingMedium: CGFloat = 16
    static let paddingLarge: CGFloat = 24

    // MARK: - Fonts (Following style.md)

    // Mono - for headings, UI labels, buttons
    static func monoFont(size: CGFloat, weight: Font.Weight = .bold) -> Font {
        .system(size: size, weight: weight, design: .monospaced)
    }

    // Sans - for body text
    static func sansFont(size: CGFloat, weight: Font.Weight = .regular) -> Font {
        .system(size: size, weight: weight, design: .default)
    }
}

// MARK: - Text Styles
extension View {
    /// Mono uppercase with tracking for buttons/labels
    func buttonTextStyle() -> some View {
        self
            .font(Theme.monoFont(size: 12, weight: .bold))
            .textCase(.uppercase)
            .tracking(1.2)
    }

    /// Mono for section headers
    func sectionHeaderStyle() -> some View {
        self
            .font(Theme.monoFont(size: 18, weight: .bold))
    }

    /// Sans for body/descriptions
    func bodyTextStyle() -> some View {
        self
            .font(Theme.sansFont(size: 14, weight: .regular))
    }
}
