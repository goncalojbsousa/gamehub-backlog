import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'dna',
    text: {
        vi: {
            title: 'DNA',
            summary: 'DNA là phân tử dài mang thông tin di truyền, giống như cuốn sách hướng dẫn nằm trong tế bào.',
            body: `DNA có hình thang xoắn, gồm hai sợi quấn quanh nhau. Bậc thang làm từ bốn loại “chữ cái”: A, T, C và G. A luôn đi với T, C luôn đi với G, nên khi tách đôi, mỗi sợi là khuôn để tạo lại sợi kia.

## Ví dụ

Nếu một sợi có đoạn A-C-G-T thì sợi đối diện sẽ là T-G-C-A.
`,
            infobox: { 'Cách gọi khác': 'ADN' },
        },
        en: {
            title: 'DNA',
            summary: 'DNA is a long molecule that carries genetic information, like an instruction book kept inside the cell.',
            body: `It is shaped like a twisted ladder made of two strands. The rungs use four “letters”: A, T, C and G. A always pairs with T, and C with G, so when the strands separate, each one is a pattern for rebuilding the other.

## Example

If one strand reads A-C-G-T, the strand facing it reads T-G-C-A.
`,
        },
    },
    gameIds: ['g9k-pea-garden'],
    related: ['glossary/gene', 'glossary/mutation', 'glossary/cell'],
    newsSlugs: ['pea-garden-guide'],
    sources: [
        { title: 'NHGRI: A Brief Guide to Genomics', url: 'https://www.genome.gov/about-genomics/fact-sheets/A-Brief-Guide-to-Genomics', accessed: '2026-12-24' },
        { title: 'NHGRI Talking Glossary: ACGT', url: 'https://www.genome.gov/genetics-glossary/acgt', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
