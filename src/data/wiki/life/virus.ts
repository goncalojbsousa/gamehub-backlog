import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'virus',
    text: {
        vi: {
            title: 'Virus',
            summary: 'Virus là hạt rất nhỏ gồm vật liệu di truyền trong vỏ protein. Virus không phải tế bào và chỉ nhân lên được bên trong tế bào khác.',
            body: `Virus nhỏ tới mức kính hiển vi thường ở trường không thấy được. Phần lớn chỉ rộng 20–250 nanomet. Một milimet dài bằng một triệu nanomet.

## Bên trong một hạt virus

- **Lõi** là DNA hoặc RNA, mang bản hướng dẫn để làm ra virus mới.
- **Vỏ protein** bọc quanh lõi, gọi là capsid.
- **Màng bọc** chỉ có ở một số virus, như virus cúm.

Virus không có ribosome, không ăn và không tự lớn. Vì thế nhiều nhà khoa học không xếp virus vào nhóm sinh vật.

## Virus nhân lên thế nào?

Virus bám vào một tế bào hợp với nó rồi đưa lõi vào trong. Tế bào làm theo bản hướng dẫn ấy và tạo ra nhiều hạt virus mới. Mỗi loại virus thường chỉ hợp với một số tế bào nhất định.

Có virus chỉ nhắm vào vi khuẩn. Chúng tên là thể thực khuẩn, ví dụ virus T4 của *E. coli*. Chúng không làm hại người.

## Vài virus bạn hay nghe tên

- **Virus cúm A** có hai loại protein trên vỏ, viết tắt là H và N. Tên H1N1 lấy từ đó.
- **Virus Dengue** gây sốt xuất huyết, lây qua muỗi vằn. Đậy chum vại và đổ nước đọng thì muỗi có ít chỗ đẻ trứng hơn.
- **Virus viêm gan B** rộng khoảng 42 nanomet.

## Cơ thể chống lại ra sao?

Hệ miễn dịch tìm và dọn virus. Vắc xin giúp cơ thể làm quen trước với một số virus, nhờ đó phản ứng nhanh hơn khi gặp thật. Nếu bạn bị sốt hay thấy mệt, hãy hỏi bác sĩ hoặc người lớn.

## Gặp virus trong game

Chip Khám Phá Cơ Thể và Chip Và Đội Bạch Cầu có virus cúm và virus viêm gan B. Chip Tuần Tra Tế Bào có virus adeno. Chip Soi Giọt Nước Màu có virus T4. Trong game virus chạy và nhảy cho vui, còn ngoài đời chúng chỉ trôi theo dòng.
`,
            infobox: {
                'Loại': 'Hạt không có cấu tạo tế bào',
                'Cỡ thường gặp': 'Khoảng 20–250 nanomet',
                'Thành phần': 'DNA hoặc RNA, vỏ protein, có loại thêm màng bọc',
                'Nhân lên': 'Chỉ bên trong tế bào chủ',
            },
        },
        en: {
            title: 'Virus',
            summary: 'A virus is a tiny particle: genetic material in a protein coat. It is not a cell and can only multiply inside someone else\'s cell.',
            body: `Viruses are too small for an ordinary school microscope. Most are only 20–250 nanometres across. There are one million nanometres in a millimetre.

## Inside a virus particle

- **The core** is DNA or RNA, carrying the instructions for new viruses.
- **The protein coat** around it is called a capsid.
- **An envelope** is found only on some viruses, such as influenza.

A virus has no ribosomes, does not eat and does not grow. That is why many scientists do not count viruses as living things.

## How do viruses multiply?

A virus sticks to a cell that suits it and gets its core inside. The cell follows those instructions and builds many new virus particles. Each kind of virus usually fits only certain cells.

Some viruses go only for bacteria. They are called bacteriophages, for example the T4 virus of *E. coli*. They do not harm people.

## Some names you may hear

- **Influenza A** has two proteins on its surface, shortened to H and N. That is where a name like H1N1 comes from.
- **Dengue virus** causes dengue fever and is spread by Aedes mosquitoes. Covering water jars and emptying standing water leaves them fewer places to lay eggs.
- **Hepatitis B virus** is about 42 nanometres across.

## How does the body fight back?

The immune system finds viruses and clears them. Vaccines let the body meet some viruses in advance, so it reacts faster to the real thing. If you have a fever or feel ill, ask a doctor or a grown-up.

## Viruses in our games

Chip Explores the Body and Chip and the White Cell Team feature influenza and hepatitis B viruses. Chip and the Cell Patrol has adenovirus. Chip and the Colorful Drop has T4. In the games viruses run and jump for fun; in real life they only drift.
`,
            infobox: {
                Type: 'Particle with no cell structure',
                'Usual size': 'About 20–250 nanometres',
                'Made of': 'DNA or RNA, a protein coat, sometimes an envelope',
                Multiplies: 'Only inside a host cell',
            },
        },
    },
    gameIds: ['g9k-chip-runner', 'g9k-immune-team', 'g9k-cell-patrol', 'g9k-pond-drop'],
    related: ['life/bacteria', 'life/cell', 'life/immune-system', 'life/antibody', 'glossary/virus'],
    newsSlugs: ['chip-runner-guide', 'cell-patrol-guide'],
    sources: [
        { title: 'OpenStax Biology 2e, 21.1 Viral Evolution, Morphology, and Classification', url: 'https://openstax.org/books/biology-2e/pages/21-1-viral-evolution-morphology-and-classification', accessed: '2026-12-24' },
        { title: 'OpenStax Concepts of Biology, 17.1 Viruses', url: 'https://openstax.org/books/concepts-biology/pages/17-1-viruses', accessed: '2026-12-24' },
        { title: 'CDC, Types of Influenza Viruses', url: 'https://www.cdc.gov/flu/about/viruses-types.html', accessed: '2026-12-24' },
        { title: 'WHO, Dengue and severe dengue', url: 'https://www.who.int/news-room/fact-sheets/detail/dengue-and-severe-dengue', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
