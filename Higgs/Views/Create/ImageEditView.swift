import SwiftUI
import PhotosUI

struct ImageEditView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var selectedItem: PhotosPickerItem?
    @State private var selectedImageData: Data?
    @State private var prompt: String = ""
    @State private var isProcessing: Bool = false
    @State private var editedImageData: Data?

    var body: some View {
        VStack(spacing: 0) {
            ScrollView {
                VStack(spacing: 20) {
                    // Image Upload Area
                    ZStack {
                        RoundedRectangle(cornerRadius: Theme.cardRadius)
                            .fill(Theme.bgCard)
                            .frame(maxWidth: .infinity)
                            .frame(height: 280)
                            .overlay(
                                RoundedRectangle(cornerRadius: Theme.cardRadius)
                                    .stroke(Theme.border, lineWidth: 1)
                            )

                        if let imageData = selectedImageData,
                           let uiImage = UIImage(data: imageData) {
                            Image(uiImage: uiImage)
                                .resizable()
                                .aspectRatio(contentMode: .fit)
                                .frame(maxHeight: 260)
                                .clipShape(RoundedRectangle(cornerRadius: 12))
                                .overlay(alignment: .topTrailing) {
                                    Button {
                                        selectedImageData = nil
                                        selectedItem = nil
                                    } label: {
                                        Image(systemName: "xmark.circle.fill")
                                            .font(.system(size: 24))
                                            .foregroundStyle(Theme.textPrimary)
                                            .background(Theme.bgPrimary.opacity(0.5))
                                            .clipShape(Circle())
                                    }
                                    .padding(8)
                                }
                        } else {
                            PhotosPicker(selection: $selectedItem, matching: .images) {
                                VStack(spacing: 12) {
                                    Image(systemName: "photo.on.rectangle.angled")
                                        .font(.system(size: 48))
                                        .foregroundStyle(Theme.textSecondary)
                                    Text("UPLOAD IMAGE")
                                        .font(Theme.font(Theme.fontXS, weight: .bold))
                                        .textCase(.uppercase)
                                        .tracking(1.5)
                                        .foregroundStyle(Theme.accentGray)
                                }
                            }
                        }
                    }
                    .padding(.horizontal, Theme.paddingMedium)

                    // Prompt Input
                    VStack(alignment: .leading, spacing: 8) {
                        Text("EDIT PROMPT")
                            .font(Theme.font(Theme.fontXS, weight: .bold))
                            .textCase(.uppercase)
                            .tracking(1.5)
                            .foregroundStyle(Theme.accentGray)
                            .padding(.horizontal, Theme.paddingMedium)

                        TextField("Describe how you want to edit this image...", text: $prompt, axis: .vertical)
                            .font(Theme.font(Theme.fontBase, weight: .regular))
                            .foregroundStyle(Theme.textPrimary)
                            .lineLimit(3...6)
                            .padding(12)
                            .background(Theme.bgCard)
                            .clipShape(RoundedRectangle(cornerRadius: Theme.buttonRadius))
                            .overlay(
                                RoundedRectangle(cornerRadius: Theme.buttonRadius)
                                    .stroke(Theme.border, lineWidth: 1)
                            )
                            .padding(.horizontal, Theme.paddingMedium)
                    }
                }
                .padding(.top, Theme.paddingMedium)
            }

            // Generate Button
            VStack {
                Button(action: editImage) {
                    HStack(spacing: 8) {
                        if isProcessing {
                            ProgressView()
                                .tint(Theme.bgPrimary)
                        } else {
                            Image(systemName: "wand.and.stars")
                            Text("EDIT IMAGE")
                                .font(Theme.font(Theme.fontSM, weight: .bold))
                                .textCase(.uppercase)
                                .tracking(1.5)
                        }
                    }
                    .foregroundStyle(Theme.bgPrimary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(canEdit ? Theme.textPrimary : Theme.textSecondary)
                    .clipShape(RoundedRectangle(cornerRadius: Theme.buttonRadius))
                }
                .disabled(!canEdit || isProcessing)
            }
            .padding(Theme.paddingMedium)
            .background(Theme.bgSecondary)
        }
        .background(Theme.bgPrimary)
        .navigationTitle("Image Edit")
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

    private var canEdit: Bool {
        selectedImageData != nil && !prompt.isEmpty
    }

    private func editImage() {
        isProcessing = true
        // TODO: Call Image Edit API
        Task {
            do {
                // Simulate API call
                try await Task.sleep(nanoseconds: 2_000_000_000)
                // let result = try await APIService.shared.editImage(imageData: selectedImageData!, prompt: prompt)
                isProcessing = false
            } catch {
                isProcessing = false
            }
        }
    }
}

#Preview {
    NavigationStack {
        ImageEditView()
    }
}
