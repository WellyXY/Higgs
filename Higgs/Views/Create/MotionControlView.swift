import SwiftUI
import PhotosUI

struct MotionControlView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var selectedItem: PhotosPickerItem?
    @State private var selectedImageData: Data?
    @State private var motionType: MotionType = .zoom
    @State private var motionIntensity: Double = 0.5
    @State private var isProcessing: Bool = false

    var body: some View {
        VStack(spacing: 0) {
            // Image Preview Area
            ZStack {
                RoundedRectangle(cornerRadius: Theme.cardRadius)
                    .fill(Theme.bgCard)
                    .frame(maxWidth: .infinity)
                    .frame(height: 280)

                if let imageData = selectedImageData,
                   let uiImage = UIImage(data: imageData) {
                    Image(uiImage: uiImage)
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .clipShape(RoundedRectangle(cornerRadius: Theme.cardRadius))
                } else {
                    PhotosPicker(selection: $selectedItem, matching: .images) {
                        VStack(spacing: 12) {
                            Image(systemName: "figure.walk.motion")
                                .font(.system(size: 48))
                                .foregroundStyle(Theme.textSecondary)
                            Text("Select an image to animate")
                                .font(.system(size: 14))
                                .foregroundStyle(Theme.textSecondary)
                        }
                    }
                }
            }
            .padding(Theme.paddingMedium)

            // Motion Type Selection
            VStack(alignment: .leading, spacing: 12) {
                Text("Motion Type")
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Theme.textPrimary)

                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        ForEach(MotionType.allCases, id: \.self) { type in
                            MotionTypeButton(
                                type: type,
                                isSelected: motionType == type
                            ) {
                                motionType = type
                            }
                        }
                    }
                }
            }
            .padding(.horizontal, Theme.paddingMedium)

            // Intensity Slider
            VStack(alignment: .leading, spacing: 12) {
                HStack {
                    Text("Intensity")
                        .font(.system(size: 16, weight: .semibold))
                        .foregroundStyle(Theme.textPrimary)
                    Spacer()
                    Text("\(Int(motionIntensity * 100))%")
                        .font(.system(size: 14, weight: .medium))
                        .foregroundStyle(Theme.textSecondary)
                }

                Slider(value: $motionIntensity, in: 0...1)
                    .tint(Theme.accentOrange)
            }
            .padding(Theme.paddingMedium)

            Spacer()

            // Generate Button
            VStack(spacing: 16) {
                Button(action: generateMotion) {
                    HStack {
                        if isProcessing {
                            ProgressView()
                                .tint(Theme.bgPrimary)
                        } else {
                            Image(systemName: "play.fill")
                            Text("Generate Motion")
                        }
                    }
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Theme.bgPrimary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(Theme.textPrimary)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                }
                .disabled(selectedImageData == nil || isProcessing)
                .opacity(selectedImageData == nil ? 0.5 : 1)
            }
            .padding(Theme.paddingMedium)
            .background(Theme.bgSecondary)
        }
        .background(Theme.bgPrimary)
        .navigationTitle("Motion Control")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(Theme.bgPrimary, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
        .onChange(of: selectedItem) { _, newValue in
            Task {
                if let data = try? await newValue?.loadTransferable(type: Data.self) {
                    selectedImageData = data
                }
            }
        }
    }

    private func generateMotion() {
        isProcessing = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            isProcessing = false
        }
    }
}

enum MotionType: String, CaseIterable {
    case zoom = "Zoom"
    case pan = "Pan"
    case rotate = "Rotate"
    case parallax = "Parallax"
    case morph = "Morph"

    var icon: String {
        switch self {
        case .zoom: return "plus.magnifyingglass"
        case .pan: return "arrow.left.and.right"
        case .rotate: return "arrow.triangle.2.circlepath"
        case .parallax: return "square.stack.3d.up"
        case .morph: return "wand.and.rays"
        }
    }
}

struct MotionTypeButton: View {
    let type: MotionType
    let isSelected: Bool
    var action: () -> Void

    var body: some View {
        Button(action: action) {
            VStack(spacing: 6) {
                Image(systemName: type.icon)
                    .font(.system(size: 20))
                Text(type.rawValue)
                    .font(.system(size: 12))
            }
            .foregroundStyle(isSelected ? Theme.bgPrimary : Theme.textPrimary)
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(isSelected ? Theme.textPrimary : Theme.bgCard)
            .clipShape(RoundedRectangle(cornerRadius: Theme.buttonRadius))
            .overlay(
                RoundedRectangle(cornerRadius: Theme.buttonRadius)
                    .stroke(isSelected ? Color.clear : Theme.border, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
    }
}

#Preview {
    NavigationStack {
        MotionControlView()
    }
}
