import SwiftUI

struct MotionControlView: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(spacing: 24) {
            Spacer()

            Image(systemName: "figure.walk.motion")
                .font(.system(size: 64))
                .foregroundStyle(Theme.textSecondary)

            Text("COMING SOON")
                .font(Theme.font(Theme.fontXL, weight: .bold))
                .textCase(.uppercase)
                .tracking(2)
                .foregroundStyle(Theme.textPrimary)

            Text("Motion Control will allow you to upload video and images to generate custom animations.")
                .font(Theme.font(Theme.fontSM, weight: .regular))
                .foregroundStyle(Theme.accentGray)
                .multilineTextAlignment(.center)
                .padding(.horizontal, 40)

            Spacer()
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Theme.bgPrimary)
        .navigationTitle("Motion Control")
        .navigationBarTitleDisplayMode(.inline)
        .toolbarBackground(Theme.bgPrimary, for: .navigationBar)
        .toolbarColorScheme(.dark, for: .navigationBar)
    }
}

#Preview {
    NavigationStack {
        MotionControlView()
    }
}
