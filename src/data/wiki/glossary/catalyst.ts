import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'catalyst',
    text: {
        vi: {
            title: 'Chất xúc tác',
            summary: 'Chất xúc tác là chất làm phản ứng hoá học chạy nhanh hơn mà cuối cùng không bị dùng hết.',
            body: `Nó mở cho phản ứng một con đường tốn ít năng lượng hơn, giống như một đường hầm xuyên núi thay cho việc leo qua đỉnh. Nhờ vậy nhà máy tiết kiệm được nhiệt và thời gian. Enzyme là chất xúc tác có trong cơ thể sống.

## Ví dụ

Ống xả ô tô có một bộ phận chứa kim loại quý làm chất xúc tác, giúp biến khí độc thành khí ít hại hơn.
`,
            infobox: { 'Cách gọi khác': 'xúc tác' },
        },
        en: {
            title: 'Catalyst',
            summary: 'A catalyst is a substance that makes a chemical reaction go faster and is not used up in the end.',
            body: `It opens a path that needs less energy, like a tunnel through a mountain instead of a climb over the top. That saves factories heat and time. Enzymes are the catalysts found in living things.

## Example

A car’s exhaust has a part with precious metals that act as a catalyst and help turn harmful gases into less harmful ones.
`,
        },
    },
    related: ['glossary/enzyme', 'glossary/chemical-reaction'],
    sources: [
        { title: 'OpenStax Chemistry 2e: 12.7 Catalysis', url: 'https://openstax.org/books/chemistry-2e/pages/12-7-catalysis', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
