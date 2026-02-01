import SwiftUI

/// App Icon Design - Export at 1024x1024 for App Store
struct AppIconView: View {
    var size: CGFloat = 1024

    var body: some View {
        ZStack {
            // Lime background
            Rectangle()
                .fill(Color(hex: "#CDFF00"))

            // Black "H" line art
            HiggsIconShape()
                .stroke(Color.black, style: StrokeStyle(lineWidth: size * 0.035, lineCap: .round))
                .padding(size * 0.22)
        }
        .frame(width: size, height: size)
    }
}

/// Minimal "H" shape with small particle dot
struct HiggsIconShape: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()

        let width = rect.width
        let height = rect.height

        // Left vertical line of H
        path.move(to: CGPoint(x: width * 0.28, y: height * 0.12))
        path.addLine(to: CGPoint(x: width * 0.28, y: height * 0.88))

        // Right vertical line of H
        path.move(to: CGPoint(x: width * 0.72, y: height * 0.12))
        path.addLine(to: CGPoint(x: width * 0.72, y: height * 0.88))

        // Horizontal line of H
        path.move(to: CGPoint(x: width * 0.28, y: height * 0.5))
        path.addLine(to: CGPoint(x: width * 0.72, y: height * 0.5))

        // Small dot (particle) - top right, very small
        let dotRadius = width * 0.025
        let dotCenter = CGPoint(x: width * 0.88, y: height * 0.12)
        path.addEllipse(in: CGRect(
            x: dotCenter.x - dotRadius,
            y: dotCenter.y - dotRadius,
            width: dotRadius * 2,
            height: dotRadius * 2
        ))

        return path
    }
}

#Preview("App Icon 1024") {
    AppIconView(size: 512)
}

#Preview("App Icon Rounded") {
    AppIconView(size: 200)
        .clipShape(RoundedRectangle(cornerRadius: 44))
}
