import SwiftUI

enum Theme {
    // MARK: - Colors (from style.md)
    static let bgPrimary = Color(hex: "#000000")
    static let bgCard = Color(hex: "#111111")
    static let bgSecondary = Color(hex: "#111111")
    static let bgOverlay = Color.white.opacity(0.05)

    static let textPrimary = Color(hex: "#ffffff")
    static let textSecondary = Color(hex: "#414141")
    static let accentGray = Color(hex: "#cbcbcb")

    static let border = Color(hex: "#333333")
    static let borderLight = Color.white.opacity(0.1)

    // Accent colors
    static let accentOrange = Color(hex: "#E8956D")  // Soft coral
    static let accentGreen = Color(hex: "#6BBEAA")   // Soft sage teal
    static let accentPurple = Color(hex: "#A78BDA")  // Soft lavender
    static let accentLime = Color(hex: "#CDFF00")    // Bright lime for branding

    // MARK: - Dimensions
    static let cardRadius: CGFloat = 16
    static let buttonRadius: CGFloat = 8
    static let smallRadius: CGFloat = 4

    // MARK: - Spacing
    static let paddingSmall: CGFloat = 8
    static let paddingMedium: CGFloat = 16
    static let paddingLarge: CGFloat = 24

    // MARK: - Fonts (from style.md - ALL MONO)
    // Nav/Buttons: text-xs or text-sm, bold, mono, uppercase, tracking-wide
    // Headings: bold, mono
    // Body: mono

    static let fontXS: CGFloat = 11
    static let fontSM: CGFloat = 13
    static let fontBase: CGFloat = 15
    static let fontLG: CGFloat = 18
    static let fontXL: CGFloat = 22
    static let font2XL: CGFloat = 28

    static func font(_ size: CGFloat, weight: Font.Weight = .regular) -> Font {
        .system(size: size, weight: weight, design: .monospaced)
    }
}
