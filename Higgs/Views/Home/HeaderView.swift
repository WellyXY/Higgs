import SwiftUI

struct HeaderView: View {
    var credits: Int = 175

    var body: some View {
        HStack {
            // Logo with PLUS badge
            HStack(spacing: 4) {
                Text("Higgs")
                    .font(Theme.monoFont(size: 22, weight: .bold))
                    .foregroundStyle(Theme.textPrimary)

                Text("PLUS")
                    .font(Theme.monoFont(size: 9, weight: .bold))
                    .textCase(.uppercase)
                    .tracking(0.5)
                    .foregroundStyle(.black)
                    .padding(.horizontal, 6)
                    .padding(.vertical, 3)
                    .background(Theme.textPrimary)
                    .clipShape(RoundedRectangle(cornerRadius: 4))
            }

            Spacer()

            // Credits
            HStack(spacing: 4) {
                Image(systemName: "bolt.fill")
                    .font(.system(size: 14, weight: .semibold))
                    .foregroundStyle(Theme.accentOrange)
                Text("\(credits)")
                    .font(Theme.monoFont(size: 14, weight: .semibold))
                    .foregroundStyle(Theme.textPrimary)
            }
            .padding(.horizontal, 12)
            .padding(.vertical, 8)
            .background(Theme.bgCard)
            .clipShape(Capsule())
            .overlay(
                Capsule()
                    .stroke(Theme.border, lineWidth: 1)
            )
        }
        .padding(.horizontal, Theme.paddingMedium)
        .padding(.vertical, Theme.paddingSmall)
    }
}

#Preview {
    HeaderView()
        .background(Color.black)
}
