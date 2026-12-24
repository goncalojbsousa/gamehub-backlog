import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'opposition',
    text: {
        vi: {
            title: 'Xung đối',
            summary: 'Xung đối là lúc Trái Đất nằm giữa Mặt Trời và một hành tinh ở phía ngoài, ba thiên thể gần như thẳng hàng.',
            body: `Quanh thời điểm này, hành tinh đó ở gần ta và sáng hơn bình thường, lại hiện trên bầu trời gần như suốt đêm. Trái Đất bay nhanh hơn Sao Hỏa, nên cứ khoảng 26 tháng lại “đuổi kịp” một lần.

## Ví dụ

Đêm Sao Hỏa xung đối, Mặt Trời vừa lặn ở phía tây thì Sao Hỏa mọc lên ở phía đông, một chấm sáng màu cam.
`,
            infobox: { 'Cách gọi khác': 'vị trí xung đối' },
        },
        en: {
            title: 'Opposition',
            summary: 'Opposition is when Earth sits between the Sun and an outer planet, with all three almost in a line.',
            body: `Around that time the planet is close to us, brighter than usual and visible for most of the night. Earth moves faster than Mars, so it catches up with it about every 26 months.

## Example

On the night of a Mars opposition, the Sun sets in the west just as Mars rises in the east, a bright orange dot.
`,
            infobox: { 'Also called': 'planetary opposition' },
        },
    },
    related: ['space/opposition', 'glossary/orbit', 'glossary/planet', 'glossary/perihelion'],
    sources: [
        { title: 'NASA: Hubble Takes Mars Portrait Near Close Approach', url: 'https://science.nasa.gov/solar-system/planets/mars/hubble-takes-mars-portrait-near-close-approach/', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
