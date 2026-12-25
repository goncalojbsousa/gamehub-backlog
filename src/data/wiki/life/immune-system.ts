import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'immune-system',
    text: {
        vi: {
            title: 'Hệ miễn dịch và bạch cầu',
            summary: 'Hệ miễn dịch là đội bảo vệ của cơ thể: có hàng rào bên ngoài, bạch cầu bên trong và trí nhớ về những vi khuẩn, virus đã gặp.',
            body: `Mỗi ngày cơ thể bạn gặp vô số vi khuẩn và virus. Phần lớn không làm gì được bạn, nhờ hệ miễn dịch.

## Lớp một: hàng rào

- **Da** lành lặn chặn đường vào.
- **Lớp nhầy và lông mao** trong đường thở giữ bụi rồi quét ra.
- **Acid dạ dày** làm phần lớn vi khuẩn nuốt vào không qua nổi.

## Lớp hai: miễn dịch bẩm sinh

Đội này có sẵn từ lúc sinh ra và phản ứng ngay. Họ nhận ra dấu hiệu chung của vi khuẩn, virus, nhưng không phân biệt kỹ từng loại.

- **Bạch cầu trung tính** đông nhất, chiếm khoảng 50–70% bạch cầu trong máu. Năm 2004, các nhà khoa học mô tả cách chúng tung lưới DNA để giữ vi khuẩn.
- **Đại thực bào** nuốt vi khuẩn và dọn mảnh vụn.
- **Tế bào NK** nhận ra tế bào có dấu hiệu bất thường.

## Lớp ba: miễn dịch thích ứng

Đội này chậm hơn nhưng nhắm rất trúng.

- **Tế bào B** tạo ra kháng thể.
- **Tế bào T** giúp chỉ huy, hoặc dọn các tế bào đã nhiễm virus.

Sau trận đầu, một số tế bào B và T ở lại làm tế bào nhớ. Lần sau gặp lại, cơ thể phản ứng sớm hơn. Vắc xin dựa vào chính trí nhớ này.

## Khối tế bào lạ

Đôi khi một tế bào của cơ thể thay đổi và chia mãi không theo tín hiệu. Bạch cầu luôn canh chừng để dọn những tế bào như thế, dù không phải lúc nào cũng phát hiện được.

## Khi thấy không khoẻ

Sốt hay mệt có thể là dấu hiệu cơ thể đang làm việc. Bạn hãy nói với người lớn và hỏi bác sĩ, đừng tự uống thuốc.

## Gặp hệ miễn dịch trong game

Chip Và Đội Bạch Cầu cho bạn làm đại thực bào. Chip Tuần Tra Tế Bào có tế bào T và tế bào NK. Chip Và Xe Tăng Tí Hon có hàng rào thật của từng cơ quan; chiếc xe tăng thì chỉ là tưởng tượng.
`,
            infobox: {
                'Loại': 'Hệ cơ quan bảo vệ cơ thể',
                'Hai phần': 'Miễn dịch bẩm sinh và miễn dịch thích ứng',
                'Tế bào chính': 'Bạch cầu',
                'Bạch cầu trong máu': 'Khoảng 5.000–10.000 mỗi microlit',
            },
        },
        en: {
            title: 'Immune system and white blood cells',
            summary: 'The immune system protects the body with outer barriers, white blood cells inside, and a memory of the bacteria and viruses it has met.',
            body: `Your body meets countless bacteria and viruses every day. Most never get anywhere, thanks to your immune system.

## Layer one: barriers

- **Skin** that is not broken keeps them out.
- **Mucus and cilia** in the airways trap dust and sweep it away.
- **Stomach acid** stops most of the bacteria you swallow.

## Layer two: innate immunity

This team is ready from birth and reacts at once. It recognises general signs of bacteria and viruses but does not tell close relatives apart.

- **Neutrophils** are the most common, about 50–70% of the white cells in blood. In 2004 scientists described how they throw out nets of DNA to hold bacteria.
- **Macrophages** swallow bacteria and clear up debris.
- **NK cells** notice cells that look unusual.

## Layer three: adaptive immunity

This team is slower but aims very precisely.

- **B cells** make antibodies.
- **T cells** help direct the response, or clear cells infected by viruses.

After the first fight, some B and T cells stay on as memory cells. Next time, the body reacts sooner. Vaccines rely on this memory.

## Unusual clumps of cells

Now and then a cell of the body changes and keeps dividing without being told to. White blood cells keep watch for cells like that and clear them, although they do not always notice.

## When you feel unwell

A fever or tiredness can be a sign that your body is at work. Tell a grown-up and ask a doctor. Do not take medicine on your own.

## The immune system in our games

In Chip and the White Cell Team you are a macrophage. Chip and the Cell Patrol has T cells and NK cells. Chip and the Tiny Tank uses the real defences of each organ; only the tank is imaginary.
`,
            infobox: {
                Type: 'System that protects the body',
                'Two parts': 'Innate and adaptive immunity',
                'Main cells': 'White blood cells',
                'White cells in blood': 'About 5,000–10,000 per microlitre',
            },
        },
    },
    gameIds: ['g9k-immune-team', 'g9k-cell-patrol', 'g9k-organ-tank', 'g9k-chip-runner'],
    related: ['life/antibody', 'life/virus', 'life/bacteria', 'life/red-blood-cell', 'glossary/white-blood-cell'],
    newsSlugs: ['immune-team-guide', 'cell-patrol-guide', 'organ-tank-guide'],
    sources: [
        { title: 'NIAID (NIH), Overview of the Immune System', url: 'https://www.niaid.nih.gov/research/immune-system-overview', accessed: '2026-12-24' },
        { title: 'NIAID (NIH), Features of an Immune Response', url: 'https://www.niaid.nih.gov/research/immune-response-features', accessed: '2026-12-24' },
        { title: 'OpenStax Anatomy and Physiology 2e, 18.4 Leukocytes and Platelets', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-4-leukocytes-and-platelets', accessed: '2026-12-24' },
        { title: 'Brinkmann et al. 2004, Neutrophil extracellular traps kill bacteria', url: 'https://pubmed.ncbi.nlm.nih.gov/15001782/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
