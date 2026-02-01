import SwiftUI
import AppKit

struct HiggsIconShape: Shape {
    func path(in rect: CGRect) -> Path {
        var path = Path()
        let width = rect.width
        let height = rect.height

        // Left vertical line of H
        path.move(to: CGPoint(x: width * 0.25, y: height * 0.15))
        path.addLine(to: CGPoint(x: width * 0.25, y: height * 0.85))

        // Right vertical line of H
        path.move(to: CGPoint(x: width * 0.75, y: height * 0.15))
        path.addLine(to: CGPoint(x: width * 0.75, y: height * 0.85))

        // Horizontal line of H
        path.move(to: CGPoint(x: width * 0.25, y: height * 0.5))
        path.addLine(to: CGPoint(x: width * 0.75, y: height * 0.5))

        // Small circle accent (particle)
        let circleRadius = width * 0.06
        let circleCenter = CGPoint(x: width * 0.82, y: height * 0.18)
        path.addEllipse(in: CGRect(
            x: circleCenter.x - circleRadius,
            y: circleCenter.y - circleRadius,
            width: circleRadius * 2,
            height: circleRadius * 2
        ))
        return path
    }
}

struct AppIconView: View {
    var size: CGFloat = 1024
    var body: some View {
        ZStack {
            Rectangle().fill(Color(red: 0.8, green: 1.0, blue: 0.0))
            HiggsIconShape()
                .stroke(Color.black, lineWidth: size * 0.04)
                .padding(size * 0.2)
        }
        .frame(width: size, height: size)
    }
}

let size: CGFloat = 1024
let renderer = ImageRenderer(content: AppIconView(size: size))
renderer.scale = 1.0

if let nsImage = renderer.nsImage {
    if let tiffData = nsImage.tiffRepresentation,
       let bitmap = NSBitmapImageRep(data: tiffData),
       let pngData = bitmap.representation(using: .png, properties: [:]) {
        let url = URL(fileURLWithPath: "/Users/welly/Desktop/Higgs/AppIcon.png")
        try? pngData.write(to: url)
        print("Icon saved to: \(url.path)")
    }
}
