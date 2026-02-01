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
                    .overlay(
                        RoundedRectangle(cornerRadius: Theme.cardRadius)
                            .stroke(Theme.border, lineWidth: 1)
                    )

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
                            Text("TAP TO SELECT AN IMAGE")
                                .font(Theme.font(Theme.fontXS, weight: .bold))
                                .textCase(.uppercase)
                                .tracking(1.5)
                                .foregroundStyle(Theme.accentGray)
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
                    .font(Theme.font(Theme.fontBase, weight: .regular))
                    .foregroundStyle(Theme.textPrimary)
                    .lineLimit(2...4)
                    .padding(12)
                    .background(Theme.bgCard)
                    .clipShape(RoundedRectangle(cornerRadius: Theme.buttonRadius))
                    .overlay(
                        RoundedRectangle(cornerRadius: Theme.buttonRadius)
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
                            Text("APPLY EDIT")
                                .font(Theme.font(Theme.fontSM, weight: .bold))
                                .textCase(.uppercase)
                                .tracking(1.5)
                        }
                    }
                    .foregroundStyle(Theme.bgPrimary)
                    .frame(maxWidth: .infinity)
                    .padding(.vertical, 16)
                    .background(Theme.textPrimary)
                    .clipShape(RoundedRectangle(cornerRadius: Theme.buttonRadius))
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
                    .font(.system(size: 20, weight: .bold))
                Text(title)
                    .font(Theme.font(Theme.fontXS, weight: .bold))
                    .textCase(.uppercase)
                    .tracking(1)
            }
            .foregroundStyle(Theme.textPrimary)
            .padding(.horizontal, 16)
            .padding(.vertical, 12)
            .background(Theme.bgCard)
            .clipShape(RoundedRectangle(cornerRadius: Theme.buttonRadius))
            .overlay(
                RoundedRectangle(cornerRadius: Theme.buttonRadius)
                    .stroke(Theme.border, lineWidth: 1)
            )
        }
        .buttonStyle(.plain)
    }
}

#Preview {
    NavigationStack {
        ImageEditView()
    }
}
