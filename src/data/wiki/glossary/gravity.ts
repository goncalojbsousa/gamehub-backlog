import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'gravity',
    text: {
        vi: {
            title: 'Trọng lực',
            summary: 'Trọng lực là lực hút giữa các vật có khối lượng; nhờ nó mà bạn đứng được trên mặt đất.',
            body: `Vật càng nặng thì hút càng mạnh, và càng ở xa thì lực hút càng yếu. Trái Đất hút bạn xuống, còn Mặt Trời giữ các hành tinh bay quanh nó. Mọi vật đều hút nhau, nhưng những vật nhỏ như quả bóng hút quá yếu nên ta không nhận ra.

## Ví dụ

Lực hút trên bề mặt Mặt Trăng chỉ bằng khoảng một phần sáu Trái Đất. Cùng một sức bật, ở đó bạn nhảy cao hơn nhiều.
`,
            infobox: { 'Cách gọi khác': 'lực hấp dẫn, lực hút Trái Đất' },
        },
        en: {
            title: 'Gravity',
            summary: 'Gravity is the pull between things that have mass; it is what keeps your feet on the ground.',
            body: `The more mass something has, the stronger it pulls, and the further away you are, the weaker the pull. Earth pulls you down, and the Sun keeps the planets travelling around it. Everything pulls on everything else, but small things like a ball pull too weakly for us to notice.

## Example

Gravity on the surface of the Moon is only about one sixth of Earth’s. With the same push, you would jump much higher there.
`,
            infobox: { 'Also called': 'gravitational pull' },
        },
    },
    gameIds: ['g9k-orbit-launch'],
    related: ['space/gravity', 'glossary/orbit', 'glossary/gravity-assist', 'glossary/planet'],
    sources: [
        { title: 'NASA Space Place: What Is Gravity?', url: 'https://spaceplace.nasa.gov/what-is-gravity/en/', accessed: '2026-12-24' },
        { title: 'NASA NSSDCA: Planetary Fact Sheet', url: 'https://nssdc.gsfc.nasa.gov/planetary/factsheet/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
