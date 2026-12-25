import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'antibody',
    text: {
        vi: {
            title: 'Kháng thể',
            summary: 'Kháng thể là protein hình chữ Y do cơ thể làm ra để bám đúng vào một loại mầm bệnh.',
            body: `Mỗi kháng thể khớp với một hình dạng riêng trên vi khuẩn hoặc virus. Khi bám vào, nó có thể chặn mầm bệnh lại, hoặc làm dấu để bạch cầu tới dọn. Vaccine giúp cơ thể tập làm kháng thể trước khi gặp mầm bệnh thật.

## Ví dụ

Trong Chip Và Đội Bạch Cầu, vi khuẩn đã bị kháng thể dán nhãn sẽ dễ ăn hơn. Ngoài đời, đại thực bào cũng nhận ra chúng dễ hơn.
`,
        },
        en: {
            title: 'Antibody',
            summary: 'An antibody is a Y-shaped protein the body makes to grip one particular kind of germ.',
            body: `Each antibody fits one special shape on a bacterium or virus. Once attached, it can block the germ or mark it so that white blood cells come to clear it away. Vaccines let the body practise making antibodies before it meets the real germ.

## Example

In Chip and the White Cell Team, bacteria tagged by antibodies are easier to eat. In real life, macrophages find them easier to recognise too.
`,
        },
    },
    gameIds: ['g9k-immune-team'],
    related: ['life/antibody', 'glossary/white-blood-cell', 'glossary/protein', 'glossary/virus'],
    newsSlugs: ['immune-team-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Antibody', url: 'https://www.genome.gov/genetics-glossary/Antibody', accessed: '2026-12-24' },
        { title: 'Immunobiology (Janeway), NCBI Bookshelf', url: 'https://www.ncbi.nlm.nih.gov/books/NBK27100/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
