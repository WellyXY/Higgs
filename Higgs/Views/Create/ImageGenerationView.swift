import SwiftUI

struct ImageGenerationView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var prompt: String = ""
    @State private var isGenerating: Bool = false

    var body: some View {
        VStack(spacing: 0) {
            // Preview Area
            ZStack {
                RoundedRectangle(cornerRadius: Theme.cardRadius)
                    .fill(Theme.bgCard)
                    .frame(maxWidth: .infinity)
                    .frame(height: 300)

                if isGenerating {
                    ProgressView()
                        .tint(Theme.textPrimary)
                } else {
                    VStack(spacing: 12) {
                        Image(systemName: "photo.badge.plus")
                            .font(.system(size: 48))
                            .foregroundStyle(Theme.textSecondary)
                        Text("Enter a prompt to generate an image")
                            .font(.system(size: 14))
                            .foregroundStyle(Theme.textSecondary)
                    }
                }
            }
            .padding(Theme.paddingMedium)

            Spacer()

            // Prompt Input Area
            VStack(spacing: 16) {
                HStack(spacing: 12) {
                    TextField("Describe the image you want to create...", text: $prompt, axis: .vertical)
                        .textFieldStyle(.plain)
                        .font(.system(size: 16))
                        .foregroundStyle(Theme.textPrimary)
                        .lineLimit(3...6)
                        .padding(12)
                        .background(Theme.bgCard)
                        .clipShape(RoundedRectangle(cornerRadius: 12))
                        .overlay(
                            RoundedRectangle(cornerRadius: 12)
                                .stroke(Theme.border, lineWidth: 1)
                        )
                }

                // Generate Button
                Button(action: generateImage) {
                    HStack {
                        if isGenerating {
                            ProgressView()
                                .tint(Theme.bgPrimary)
                        } else {
                            Image(systemName: "wand.and.stars")
                            Text("Generate")
                        }
                    }
                    .font(.system(size: 16, weight: .semibold))
                    .foregroundStyle(Theme.bgPrimary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(Theme.textPrimary)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                }
                .disabled(prompt.isEmpty || isGenerating)
                .opacity(prompt.isEmpty ? 0.5 : 1)
            }
            .padding(Theme.paddingMedium)
            .background(Theme.bgSecondary)
        }
        .background(Theme.bgPrimary)
        .navigationTitle("Image Generation")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(Theme.bgPrimary, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
    }

    private func generateImage() {
        isGenerating = true
        // Simulate API call
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            isGenerating = false
        }
    }
}

#Preview {
    NavigationStack {
        ImageGenerationView()
    }
}
