import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'gravity-assist',
    text: {
        vi: {
            title: 'Mượn lực hút',
            summary: 'Mượn lực hút là cách tàu vũ trụ bay lướt qua một hành tinh để đổi tốc độ và hướng mà tốn rất ít nhiên liệu.',
            body: `Hành tinh đang chạy quanh Mặt Trời. Khi tàu lướt qua đúng chỗ, nó được kéo theo và nhận thêm một chút tốc độ của hành tinh. Lướt qua phía khác thì tàu lại chậm đi. Hành tinh to tới mức gần như không thay đổi gì.

## Ví dụ

Tàu Voyager 2 lần lượt mượn lực của Sao Mộc, Sao Thổ và Sao Thiên Vương để tới Sao Hải Vương sau 12 năm.
`,
            infobox: { 'Cách gọi khác': 'mượn lực hấp dẫn, hỗ trợ hấp dẫn' },
        },
        en: {
            title: 'Gravity assist',
            summary: 'A gravity assist is when a spacecraft swings past a planet to change its speed and direction with very little fuel.',
            body: `The planet is moving around the Sun. If the spacecraft passes in the right place, it is pulled along and picks up some of the planet’s speed. Passing on the other side slows it down instead. The planet is so huge that it hardly changes at all.

## Example

Voyager 2 used Jupiter, Saturn and Uranus one after another to reach Neptune in 12 years.
`,
            infobox: { 'Also called': 'gravitational slingshot' },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/gravity-assist', 'glossary/gravity', 'glossary/orbit', 'glossary/planet'],
    sources: [
        { title: 'NASA: A Gravity Assist Primer', url: 'https://science.nasa.gov/learn/basics-of-space-flight/primer/', accessed: '2026-12-24' },
        { title: 'NASA: Voyager, Planetary Voyage', url: 'https://science.nasa.gov/mission/voyager/planetary-voyage/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
