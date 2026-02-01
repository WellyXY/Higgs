import SwiftUI

struct TagBadge: View {
    let type: TagType

    var body: some View {
        Text(type.title)
            .font(Theme.font(9, weight: .bold))
            .textCase(.uppercase)
            .tracking(0.8)
            .foregroundStyle(accentColor)
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(accentColor.opacity(0.15))
            .clipShape(RoundedRectangle(cornerRadius: 4))
            .overlay(
                RoundedRectangle(cornerRadius: 4)
                    .stroke(accentColor.opacity(0.3), lineWidth: 1)
            )
    }

    private var accentColor: Color {
        switch type {
        case .hot:
            return Theme.accentOrange
        case .new:
            return Theme.accentGreen
        }
    }
}

#Preview {
    HStack(spacing: 12) {
        TagBadge(type: .hot)
        TagBadge(type: .new)
    }
    .padding()
    .background(Theme.bgPrimary)
}
