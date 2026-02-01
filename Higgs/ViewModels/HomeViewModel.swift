import Foundation
import SwiftUI

@MainActor
class HomeViewModel: ObservableObject {
    @Published var templates: [Template] = []
    @Published var isLoading: Bool = false
    @Published var error: Error?

    private let apiService = APIService.shared

    init() {
        loadTemplates()
    }

    func loadTemplates() {
        // For now, use mock data
        templates = Template.mockTemplates
    }

    func templates(for category: TemplateCategory) -> [Template] {
        templates.filter { $0.category == category }
    }

    func refreshTemplates() async {
        isLoading = true
        error = nil

        do {
            templates = try await apiService.fetchTemplates()
        } catch {
            self.error = error
            // Fallback to mock data on error
            templates = Template.mockTemplates
        }

        isLoading = false
    }
}
