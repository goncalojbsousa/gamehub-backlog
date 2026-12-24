import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'exoplanets',
    text: {
        vi: {
            title: 'Ngoại hành tinh',
            summary: 'Ngoại hành tinh là hành tinh ở ngoài Hệ Mặt Trời, phần lớn bay quanh một ngôi sao khác.',
            body: `Chúng ở rất xa và rất mờ, nên hiếm khi chụp được trực tiếp. Một cách tìm là canh lúc ngôi sao tối đi một chút, vì có hành tinh bay ngang phía trước. NASA đã xác nhận hơn 6.000 hành tinh như vậy.

## Ví dụ

Cứ vài ngày một ngôi sao lại mờ đi một chút, đều như đồng hồ. Các nhà thiên văn đoán có một hành tinh đang bay quanh nó, rồi đo thêm để chắc chắn.
`,
            infobox: { 'Cách gọi khác': 'hành tinh ngoài Hệ Mặt Trời' },
        },
        en: {
            title: 'Exoplanet',
            summary: 'An exoplanet is a planet outside our solar system; most of them travel around another star.',
            body: `They are very far away and very faint, so taking a direct picture is rarely possible. One way to find them is to watch for a star that dims slightly when a planet passes in front of it. NASA has confirmed more than 6,000.

## Example

Every few days a star gets a little dimmer, as regular as a clock. Astronomers suspect a planet is circling it, then measure more to be sure.
`,
            infobox: { 'Also called': 'extrasolar planet' },
        },
    },
    related: ['space/exoplanets', 'glossary/planet', 'glossary/light-year', 'glossary/orbit'],
    sources: [
        { title: 'NASA Space Place: What Is an Exoplanet?', url: 'https://spaceplace.nasa.gov/all-about-exoplanets/en/', accessed: '2026-12-24' },
        { title: 'NASA: Exoplanets', url: 'https://science.nasa.gov/exoplanets/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
