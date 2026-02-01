import SwiftUI

struct TagBadge: View {
    let type: TagType

    var body: some View {
        Text(type.title)
            .font(Theme.monoFont(size: 9, weight: .bold))
            .textCase(.uppercase)
            .tracking(0.5)
            .foregroundStyle(.white)
            .padding(.horizontal, 8)
            .padding(.vertical, 4)
            .background(backgroundColor)
            .clipShape(RoundedRectangle(cornerRadius: 4))
    }

    private var backgroundColor: Color {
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
    .background(Color.black)
}
