import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'orbit',
    text: {
        vi: {
            title: 'Quỹ đạo',
            summary: 'Quỹ đạo là đường đi lặp đi lặp lại của một vật bay quanh một vật khác trong không gian.',
            body: `Một vật ở trên quỹ đạo vừa bay ngang rất nhanh, vừa bị lực hút kéo xuống. Hai điều đó cân nhau nên nó cứ rơi vòng quanh mà không chạm đất. Mặt Trăng là vệ tinh tự nhiên, còn trạm vũ trụ là vệ tinh do con người làm ra.

## Ví dụ

Trái Đất đi hết một vòng quỹ đạo quanh Mặt Trời trong khoảng 365 ngày, tức là một năm.
`,
        },
        en: {
            title: 'Orbit',
            summary: 'An orbit is the path an object follows again and again around another object in space.',
            body: `Something in orbit moves sideways very fast while gravity pulls it down. The two balance, so it keeps falling around the planet without hitting the ground. The Moon is a natural satellite, while a space station is one made by people.

## Example

Earth completes one orbit around the Sun in about 365 days, which is one year.
`,
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/orbit', 'glossary/gravity', 'glossary/planet', 'glossary/perihelion'],
    sources: [
        { title: 'NASA Space Place: What Is an Orbit?', url: 'https://spaceplace.nasa.gov/orbits/en/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
