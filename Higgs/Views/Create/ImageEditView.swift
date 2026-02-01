import SwiftUI
import PhotosUI

struct ImageEditView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var selectedItem: PhotosPickerItem?
    @State private var selectedImageData: Data?
    @State private var editPrompt: String = ""
    @State private var isProcessing: Bool = false

    var body: some View {
        VStack(spacing: 0) {
            // Image Preview Area
            ZStack {
                RoundedRectangle(cornerRadius: Theme.cardRadius)
                    .fill(Theme.bgCard)
                    .frame(maxWidth: .infinity)
                    .frame(height: 300)

                if let imageData = selectedImageData,
                   let uiImage = UIImage(data: imageData) {
                    Image(uiImage: uiImage)
                        .resizable()
                        .aspectRatio(contentMode: .fit)
                        .clipShape(RoundedRectangle(cornerRadius: Theme.cardRadius))
                } else {
                    PhotosPicker(selection: $selectedItem, matching: .images) {
                        VStack(spacing: 12) {
                            Image(systemName: "photo.on.rectangle.angled")
                                .font(.system(size: 48))
                                .foregroundStyle(Theme.textSecondary)
                            Text("Tap to select an image")
                                .font(.system(size: 14))
                                .foregroundStyle(Theme.textSecondary)
                        }
                    }
                }
            }
            .padding(Theme.paddingMedium)

            // Edit Options
            if selectedImageData != nil {
                ScrollView(.horizontal, showsIndicators: false) {
                    HStack(spacing: 12) {
                        EditOptionButton(icon: "wand.and.stars", title: "Enhance")
                        EditOptionButton(icon: "crop", title: "Crop")
                        EditOptionButton(icon: "paintbrush", title: "Style")
                        EditOptionButton(icon: "person.crop.rectangle", title: "Remove BG")
                    }
                    .padding(.horizontal, Theme.paddingMedium)
                }
                .padding(.vertical, Theme.paddingSmall)
            }

            Spacer()

            // Prompt Input Area
            VStack(spacing: 16) {
                TextField("Describe the edit you want...", text: $editPrompt, axis: .vertical)
                    .textFieldStyle(.plain)
                    .font(.system(size: 16))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(2...4)
                    .padding(12)
                    .background(Theme.bgCard)
                    .clipShape(RoundedRectangle(cornerRadius: 12))
                    .overlay(
                        RoundedRectangle(cornerRadius: 12)
                            .stroke(Theme.border, lineWidth: 1)
                    )

                // Apply Button
                Button(action: applyEdit) {
                    HStack {
                        if isProcessing {
                            ProgressView()
                                .tint(Theme.bgPrimary)
                        } else {
                            Image(systemName: "checkmark.circle.fill")
                            Text("Apply Edit")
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

    private func applyEdit() {
        isProcessing = true
        DispatchQueue.main.asyncAfter(deadline: .now() + 2) {
            isProcessing = false
        }
    }
}

struct EditOptionButton: View {
    let icon: String
    let title: String
    var action: () -> Void = {}

    var body: some View {
        Button(action: action) {
            VStack(spacing: 6) {
                Image(systemName: icon)
                    .font(.system(size: 20))
                Text(title)
                    .font(.system(size: 12))
            }
            .foregroundStyle(Theme.textPrimary)
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .pillStyle()
        }
        .buttonStyle(.plain)
    }
}

#Preview {
    NavigationStack {
        ImageEditView()
    }
}
