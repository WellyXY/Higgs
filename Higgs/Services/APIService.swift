import Foundation

class APIService {
    static let shared = APIService()

    private let baseURL = "https://api.railway.app" // Replace with actual Railway API URL
    private let session: URLSession

    private init() {
        let config = URLSessionConfiguration.default
        config.timeoutIntervalForRequest = 30
        config.timeoutIntervalForResource = 60
        self.session = URLSession(configuration: config)
    }

    // MARK: - Template APIs

    func fetchTemplates() async throws -> [Template] {
        // TODO: Implement actual API call when Railway backend is ready
        // For now, return mock data with a simulated delay
        try await Task.sleep(nanoseconds: 500_000_000) // 0.5 second delay
        return Template.mockTemplates
    }

    func fetchTemplate(id: String) async throws -> Template? {
        // TODO: Implement actual API call
        return Template.mockTemplates.first { $0.id == id }
    }

    // MARK: - Generation APIs

    func generateImage(prompt: String) async throws -> GenerationResult {
        // TODO: Implement actual API call to Railway backend
        try await Task.sleep(nanoseconds: 2_000_000_000) // 2 second delay

        return GenerationResult(
            id: UUID().uuidString,
            status: .completed,
            resultURL: nil
        )
    }

    func editImage(imageData: Data, prompt: String) async throws -> GenerationResult {
        // TODO: Implement actual API call
        try await Task.sleep(nanoseconds: 2_000_000_000)

        return GenerationResult(
            id: UUID().uuidString,
            status: .completed,
            resultURL: nil
        )
    }

    func generateMotion(imageData: Data, motionType: String, intensity: Double) async throws -> GenerationResult {
        // TODO: Implement actual API call
        try await Task.sleep(nanoseconds: 3_000_000_000) // 3 second delay

        return GenerationResult(
            id: UUID().uuidString,
            status: .completed,
            resultURL: nil
        )
    }

    func applyTemplate(templateId: String, imageData: Data) async throws -> GenerationResult {
        // TODO: Implement actual API call
        try await Task.sleep(nanoseconds: 2_000_000_000)

        return GenerationResult(
            id: UUID().uuidString,
            status: .completed,
            resultURL: nil
        )
    }

    // MARK: - Status Check

    func checkGenerationStatus(id: String) async throws -> GenerationResult {
        // TODO: Implement actual status polling
        return GenerationResult(
            id: id,
            status: .completed,
            resultURL: nil
        )
    }
}

// MARK: - Response Models

struct GenerationResult {
    let id: String
    let status: GenerationStatus
    let resultURL: URL?
}

enum GenerationStatus: String {
    case pending
    case processing
    case completed
    case failed
}

// MARK: - API Errors

enum APIError: LocalizedError {
    case invalidURL
    case invalidResponse
    case serverError(Int)
    case decodingError
    case networkError(Error)

    var errorDescription: String? {
        switch self {
        case .invalidURL:
            return "Invalid URL"
        case .invalidResponse:
            return "Invalid response from server"
        case .serverError(let code):
            return "Server error: \(code)"
        case .decodingError:
            return "Failed to decode response"
        case .networkError(let error):
            return "Network error: \(error.localizedDescription)"
        }
    }
}
