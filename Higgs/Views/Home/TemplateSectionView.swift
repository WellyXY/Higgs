import SwiftUI

struct TemplateSectionView: View {
    let category: TemplateCategory
    let templates: [Template]
    var onTemplateSelected: (Template) -> Void = { _ in }

    var body: some View {
        VStack(alignment: .leading, spacing: 16) {
            // Section Header
            HStack(spacing: 10) {
                Text(category.rawValue)
                    .font(Theme.font(Theme.fontLG, weight: .bold))
                    .foregroundStyle(Theme.textPrimary)

                if let tagType = category.tagType {
                    TagBadge(type: tagType)
                }

                Spacer()
            }
            .padding(.horizontal, Theme.paddingMedium)

            // Horizontal scroll of template cards
            ScrollView(.horizontal, showsIndicators: false) {
                HStack(spacing: 12) {
                    ForEach(templates) { template in
                        TemplateCardView(
                            template: template,
                            onTap: { onTemplateSelected(template) }
                        )
                    }
                }
                .padding(.horizontal, Theme.paddingMedium)
            }
        }
    }
}

#Preview {
    TemplateSectionView(
        category: .mustTry,
        templates: Template.templates(for: .mustTry)
    )
    .background(Theme.bgPrimary)
}
