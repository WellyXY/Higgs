import SwiftUI

enum FeatureType: String, CaseIterable {
    case imageToVideo = "Image to Video"
    case imageEdit = "Image Edit"
    case motionControl = "Motion Control"

    var icon: String {
        switch self {
        case .imageToVideo:
            return "video.badge.waveform"
        case .imageEdit:
            return "photo.badge.plus"
        case .motionControl:
            return "figure.walk.motion"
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
