import SwiftUI

struct HomeView: View {
    @StateObject private var viewModel = HomeViewModel()
    @State private var selectedFeature: FeatureType?
    @State private var selectedTemplate: Template?

    var body: some View {
        NavigationStack {
            ScrollView {
                VStack(spacing: 20) {
                    // Header
                    HeaderView()

                    // Create New Card
                    CreateNewCard {
                        selectedFeature = .imageToVideo
                    }

                    // Feature Buttons Row
                    FeatureButtonsRow { feature in
                        selectedFeature = feature
                    }

                    // Template Sections
                    VStack(spacing: 28) {
                        ForEach(TemplateCategory.allCases, id: \.self) { category in
                            TemplateSectionView(
                                category: category,
                                templates: Template.templates(for: category)
                            ) { template in
                                selectedTemplate = template
                            }
                        }
                    }
                    .padding(.top, 8)

                    // Bottom spacing
                    Spacer(minLength: 40)
                }
            }
            .background(Theme.bgPrimary)
            .navigationDestination(item: $selectedFeature) { feature in
                featureDestination(for: feature)
            }
            .navigationDestination(item: $selectedTemplate) { template in
                TemplateDetailView(template: template)
            }
        }
        .preferredColorScheme(.dark)
    }

    @ViewBuilder
    private func featureDestination(for feature: FeatureType) -> some View {
        switch feature {
        case .imageToVideo:
            ImageToVideoView()
        case .imageEdit:
            ImageEditView()
        case .motionControl:
            MotionControlView()
        }
    }
}

extension FeatureType: Identifiable {
    var id: String { rawValue }
}

#Preview {
    HomeView()
}
