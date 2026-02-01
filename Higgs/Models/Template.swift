import Foundation
import SwiftUI

struct Template: Identifiable, Hashable {
    let id: String
    let title: String
    let thumbnailURL: String
    let creatorAvatarURL: String?
    let useCount: Int
    let category: TemplateCategory

    var formattedUseCount: String {
        "+ \(useCount.formattedCount)"
    }
}

enum TemplateCategory: String, CaseIterable {
    case mustTry = "Must try Templates"
    case newTrending = "New & Trending"
    case topOfWeek = "Top Templates of the Week"
    case visualEffect = "Visual Effect"

    var tagType: TagType? {
        switch self {
        case .mustTry:
            return .hot
        case .newTrending:
            return .new
        default:
            return nil
        }
    }
}

enum TagType {
    case hot
    case new

    var title: String {
        switch self {
        case .hot: return "HOT"
        case .new: return "NEW"
        }
    }

    var color: Color {
        switch self {
        case .hot: return Theme.accentOrange
        case .new: return Theme.accentGreen
        }
    }
}

// MARK: - Mock Data
extension Template {
    static let mockTemplates: [Template] = [
        // Must Try Templates
        Template(id: "1", title: "Mrs. Me", thumbnailURL: "template_1", creatorAvatarURL: "avatar_1", useCount: 3200, category: .mustTry),
        Template(id: "2", title: "Selfie with Young Self", thumbnailURL: "template_2", creatorAvatarURL: "avatar_2", useCount: 3200, category: .mustTry),
        Template(id: "3", title: "Classic Photo", thumbnailURL: "template_3", creatorAvatarURL: nil, useCount: 2800, category: .mustTry),
        Template(id: "4", title: "Portrait Master", thumbnailURL: "template_4", creatorAvatarURL: "avatar_3", useCount: 4100, category: .mustTry),

        // New & Trending
        Template(id: "5", title: "Steal the look", thumbnailURL: "template_5", creatorAvatarURL: nil, useCount: 3200, category: .newTrending),
        Template(id: "6", title: "Epic Me", thumbnailURL: "template_6", creatorAvatarURL: "avatar_4", useCount: 3200, category: .newTrending),
        Template(id: "7", title: "Hero Mode", thumbnailURL: "template_7", creatorAvatarURL: "avatar_5", useCount: 3200, category: .newTrending),
        Template(id: "8", title: "Dreamy Blur", thumbnailURL: "template_8", creatorAvatarURL: nil, useCount: 2300, category: .newTrending),

        // Top of the Week
        Template(id: "9", title: "Fire & Smoke", thumbnailURL: "template_9", creatorAvatarURL: "avatar_6", useCount: 5600, category: .topOfWeek),
        Template(id: "10", title: "Water Splash", thumbnailURL: "template_10", creatorAvatarURL: nil, useCount: 3400, category: .topOfWeek),
        Template(id: "11", title: "Light Rays", thumbnailURL: "template_11", creatorAvatarURL: "avatar_7", useCount: 2100, category: .topOfWeek),
        Template(id: "12", title: "Electric Sparks", thumbnailURL: "template_12", creatorAvatarURL: nil, useCount: 1800, category: .topOfWeek),

        // Visual Effect
        Template(id: "13", title: "Neon Glow", thumbnailURL: "template_13", creatorAvatarURL: "avatar_8", useCount: 4200, category: .visualEffect),
        Template(id: "14", title: "Vintage Film", thumbnailURL: "template_14", creatorAvatarURL: nil, useCount: 3100, category: .visualEffect),
        Template(id: "15", title: "Glitch Art", thumbnailURL: "template_15", creatorAvatarURL: "avatar_9", useCount: 2700, category: .visualEffect),
        Template(id: "16", title: "Liquid Metal", thumbnailURL: "template_16", creatorAvatarURL: nil, useCount: 1900, category: .visualEffect),
    ]

    static func templates(for category: TemplateCategory) -> [Template] {
        mockTemplates.filter { $0.category == category }
    }
}
