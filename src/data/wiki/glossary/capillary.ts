import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'capillary',
    text: {
        vi: {
            title: 'Mao mạch',
            summary: 'Mao mạch là mạch máu nhỏ nhất, nơi máu trao oxygen và chất dinh dưỡng cho các tế bào.',
            body: `Mao mạch nối động mạch với tĩnh mạch, tạo thành một mạng lưới dày khắp cơ thể. Lòng mao mạch chỉ rộng khoảng 5 tới 10 phần nghìn milimét, nên hồng cầu gần như phải đi từng cái một. Thành của nó rất mỏng để các chất đi qua dễ dàng.

## Ví dụ

Vào ngày lạnh, mặt bạn ửng hồng sau khi chạy chơi. Đó là vì có nhiều máu hơn đang chảy qua các mao mạch dưới da.
`,
        },
        en: {
            title: 'Capillary',
            summary: 'A capillary is the smallest kind of blood vessel, where blood hands oxygen and nutrients over to the cells.',
            body: `Capillaries link arteries to veins in a dense net all over the body. They are only about 5 to 10 thousandths of a millimetre wide inside, so red blood cells pass almost one at a time. Their walls are very thin so that substances can get through easily.

## Example

On a cold day your face glows pink after running around, because more blood is flowing through the capillaries under your skin.
`,
            infobox: { 'Also called': 'capillaries' },
        },
    },
    gameIds: ['g9k-heart-beat'],
    related: ['life/heart', 'glossary/red-blood-cell', 'glossary/cell'],
    newsSlugs: ['heart-beat-guide'],
    sources: [
        { title: 'OpenStax Anatomy and Physiology 2e: 20.1 Structure and Function of Blood Vessels', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/20-1-structure-and-function-of-blood-vessels', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
