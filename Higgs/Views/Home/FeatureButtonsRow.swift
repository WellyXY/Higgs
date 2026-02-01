import SwiftUI

enum FeatureType: String, CaseIterable {
    case applyEffects = "Apply Effects"
    case connectFrames = "Connect Frames"
    case buildWorlds = "Build Worlds"

    var icon: String {
        switch self {
        case .applyEffects:
            return "wand.and.stars"
        case .connectFrames:
            return "rectangle.on.rectangle"
        case .buildWorlds:
            return "globe.americas.fill"
        }
    }
}

struct FeatureButtonsRow: View {
    var onFeatureSelected: (FeatureType) -> Void = { _ in }

    var body: some View {
        ScrollView(.horizontal, showsIndicators: false) {
            HStack(spacing: 10) {
                ForEach(FeatureType.allCases, id: \.self) { feature in
                    PillButton(
                        icon: feature.icon,
                        title: feature.rawValue,
                        action: { onFeatureSelected(feature) }
                    )
                }
            }
            .padding(.horizontal, Theme.paddingMedium)
        }
    }
}

#Preview {
    FeatureButtonsRow()
        .background(Theme.bgPrimary)
}
