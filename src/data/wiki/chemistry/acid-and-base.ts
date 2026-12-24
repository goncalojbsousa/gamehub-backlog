import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'acid-and-base',
    text: {
        vi: {
            title: 'Acid và base',
            summary: 'Acid (axit) là chất cho đi hạt H⁺, base (bazơ) là chất nhận H⁺. Khi gặp nhau, chúng trung hoà và thường tạo ra muối và nước.',
            body: `Chanh chua vì có acid. Bánh xà phòng thì có tính base. Hai nhóm chất này ở khắp nơi trong bếp và trong cơ thể bạn.

## Ai cho, ai nhận?

- **Acid** cho đi một hạt H⁺, tức nguyên tử hydrogen đã mất electron.
- **Base** nhận hạt H⁺ ấy.

Trong nước, acid làm tăng số ion H₃O⁺, còn base làm tăng số ion OH⁻.

## Vài ví dụ

| Chất | Công thức | Thuộc nhóm | Gặp ở đâu |
| --- | --- | --- | --- |
| Acetic acid | CH₃COOH | Acid | Giấm ăn |
| Hydrochloric acid | HCl | Acid | Dịch vị trong dạ dày |
| Baking soda | NaHCO₃ | Base yếu | Làm bánh |
| Calcium hydroxide | Ca(OH)₂ | Base | Nước vôi trong |

## Trung hoà

Acid gặp base thì hai bên làm nhau yếu đi. Ví dụ: HCl + NaOH → NaCl + H₂O. Sản phẩm là muối ăn và nước.

Cơ thể bạn cũng làm việc này. Dịch tuỵ có bicarbonate, một base, để làm bớt acid từ dạ dày xuống ruột non.

## Mạnh và đặc là hai chuyện

Acid **mạnh** nhả gần hết H⁺ của nó trong nước. Acid **đặc** là có nhiều acid trong ít nước. Giấm là acid yếu, dù pha đặc hay loãng.

## Nhận ra bằng màu

Giấy quỳ đổi sang đỏ khi gặp acid và sang xanh khi gặp base. Nhờ chất chỉ thị màu, ta không cần nếm.

## An toàn

Acid và base mạnh gây bỏng da và mắt. Không nếm, không ngửi, không tự trộn chất tẩy rửa: có loại trộn vào nhau sinh ra khí độc. Nếu bị dính, hãy rửa ngay bằng nhiều nước, gọi người lớn và hỏi bác sĩ.

## Gặp acid và base trong game

Chip Ghép Phân Tử có bàn thí nghiệm ảo: bạn nhỏ base vào acid và xem pH nhảy vọt quanh mức 7.
`,
            infobox: {
                'Loại': 'Hai nhóm chất hoá học',
                Acid: 'Chất cho H⁺',
                Base: 'Chất nhận H⁺',
                'Gặp nhau thì': 'Trung hoà, thường ra muối và nước',
                'Đo bằng': 'Thang pH',
            },
        },
        en: {
            title: 'Acids and bases',
            summary: 'An acid gives away H⁺ and a base takes it. When they meet they neutralise each other, usually making a salt and water.',
            body: `Lemons are sour because they contain acid. A bar of soap is basic. Both groups are all around you, in the kitchen and in your body.

## Who gives, who takes?

- **An acid** gives away an H⁺, which is a hydrogen atom without its electron.
- **A base** takes that H⁺.

In water, an acid raises the number of H₃O⁺ ions, and a base raises the number of OH⁻ ions.

## Some examples

| Substance | Formula | Group | Where you find it |
| --- | --- | --- | --- |
| Acetic acid | CH₃COOH | Acid | Vinegar |
| Hydrochloric acid | HCl | Acid | Stomach juice |
| Baking soda | NaHCO₃ | Weak base | Baking |
| Calcium hydroxide | Ca(OH)₂ | Base | Limewater |

## Neutralising

When an acid meets a base, each weakens the other. For example: HCl + NaOH → NaCl + H₂O. The products are table salt and water.

Your body does this too. Pancreatic juice contains bicarbonate, a base, which tames the acid arriving from the stomach.

## Strong is not the same as concentrated

A **strong** acid lets go of nearly all its H⁺ in water. A **concentrated** acid has a lot of acid in a little water. Vinegar is a weak acid, however much or little water is added.

## Telling them apart by colour

Litmus paper turns red in acid and blue in base. With an indicator like that, there is no need to taste anything.

## Stay safe

Strong acids and bases burn skin and eyes. Never taste them, never sniff them, and never mix cleaning products: some mixtures give off poisonous gas. If any gets on you, rinse at once with plenty of water, call a grown-up and ask a doctor.

## Acids and bases in our games

Chip Builds Molecules has a virtual lab bench. You drip base into acid and watch the pH leap around 7.
`,
            infobox: {
                Type: 'Two groups of chemicals',
                Acid: 'Gives H⁺',
                Base: 'Takes H⁺',
                'When they meet': 'They neutralise, usually giving a salt and water',
                'Measured with': 'The pH scale',
            },
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['chemistry/ph-scale', 'chemistry/chemical-reaction', 'chemistry/water', 'glossary/ph-scale'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e, Chapter 14 Key Terms', url: 'https://openstax.org/books/chemistry-2e/pages/14-key-terms', accessed: '2026-12-24' },
        { title: 'OpenStax Chemistry 2e, 14.2 pH and pOH', url: 'https://openstax.org/books/chemistry-2e/pages/14-2-ph-and-poh', accessed: '2026-12-24' },
        { title: 'Royal Society of Chemistry Education, Microscale reactions of metals with acids', url: 'https://edu.rsc.org/experiments/microscale-reactions-of-metals-with-acids/509.article', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
