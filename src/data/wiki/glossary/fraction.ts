import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'fraction',
    text: {
        vi: {
            title: 'Phân số',
            summary: 'Phân số cho biết ta lấy mấy phần khi một thứ được chia thành nhiều phần bằng nhau.',
            body: `Số ở dưới là mẫu số, cho biết chia làm mấy phần. Số ở trên là tử số, cho biết lấy mấy phần. Các phần phải bằng nhau thì phân số mới đúng. Cùng một lượng có thể viết nhiều cách: 1/2 bằng 2/4.

## Ví dụ

Cắt chiếc bánh thành 8 miếng bằng nhau và ăn 3 miếng, bạn đã ăn 3/8 chiếc bánh.
`,
        },
        en: {
            title: 'Fraction',
            summary: 'A fraction tells you how many parts you take when something is split into equal parts.',
            body: `The bottom number, the denominator, says how many parts there are. The top number, the numerator, says how many you take. The parts must be equal for the fraction to be right. The same amount can be written in several ways: 1/2 equals 2/4.

## Example

Cut a cake into 8 equal pieces and eat 3 of them: you have eaten 3/8 of the cake.
`,
        },
    },
    gameIds: ['g9k-fair-slice'],
    related: ['glossary/puzzle-game'],
    sources: [
        { title: 'OpenStax Prealgebra 2e: 4.1 Visualize Fractions', url: 'https://openstax.org/books/prealgebra-2e/pages/4-1-visualize-fractions', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
