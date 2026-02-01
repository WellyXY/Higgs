import SwiftUI

struct HiggsLogo: View {
    var size: CGFloat = 28

    var body: some View {
        ZStack {
            // Outer ring
            Circle()
                .stroke(
                    LinearGradient(
                        colors: [
                            Color(hex: "#E8956D"),
                            Color(hex: "#6BBEAA")
                        ],
                        startPoint: .topLeading,
                        endPoint: .bottomTrailing
                    ),
                    lineWidth: size * 0.1
                )
                .frame(width: size, height: size)

            // Inner particle dots
            ForEach(0..<3) { index in
                Circle()
                    .fill(Theme.textPrimary)
                    .frame(width: size * 0.15, height: size * 0.15)
                    .offset(x: size * 0.25)
                    .rotationEffect(.degrees(Double(index) * 120))
            }

            // Center dot
            Circle()
                .fill(Theme.textPrimary)
                .frame(width: size * 0.2, height: size * 0.2)
        }
    }
}

#Preview {
    HStack(spacing: 20) {
        HiggsLogo(size: 28)
        HiggsLogo(size: 40)
        HiggsLogo(size: 56)
    }
    .padding()
    .background(Theme.bgPrimary)
}
