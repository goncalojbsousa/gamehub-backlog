import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'mutation',
    text: {
        vi: {
            title: 'Đột biến',
            summary: 'Đột biến là một thay đổi trong DNA, giống như một chữ bị chép khác đi trong cuốn sách hướng dẫn.',
            body: `Đột biến có thể xảy ra khi tế bào chép DNA để chia đôi, hoặc do tia cực tím và một số hoá chất. Nhiều đột biến không gây ra khác biệt gì, một số có hại, một số lại có ích ở một môi trường nhất định. Đột biến xảy ra ngẫu nhiên, không phải vì sinh vật muốn thế.

## Ví dụ

Trong một giọt nước nóng dần lên, vài sinh vật tình cờ mang đột biến giúp chịu nóng. Chúng sống tốt hơn và sinh nhiều con hơn.
`,
            infobox: { 'Cách gọi khác': 'đột biến gene' },
        },
        en: {
            title: 'Mutation',
            summary: 'A mutation is a change in DNA, like one letter copied differently in an instruction book.',
            body: `It can happen when a cell copies its DNA before dividing, or because of ultraviolet light and some chemicals. Many mutations make no difference, some do harm, and some help in a particular environment. They happen by chance, not because a living thing wants them to.

## Example

In a drop of water that slowly warms up, a few creatures happen to carry a mutation that helps them stand the heat. They do better and have more offspring.
`,
        },
    },
    gameIds: ['g9k-pond-drop'],
    related: ['glossary/dna', 'glossary/gene', 'glossary/bacteria'],
    newsSlugs: ['pond-drop-guide'],
    sources: [
        { title: 'NHGRI Talking Glossary: Mutation', url: 'https://www.genome.gov/genetics-glossary/Mutation', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
