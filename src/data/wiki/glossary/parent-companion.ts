import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'parent-companion',
    text: {
        vi: {
            title: 'Ba mẹ đồng hành',
            summary: 'Ba mẹ đồng hành là khi ba mẹ biết con chơi gì, chơi bao lâu, và cùng con đặt giới hạn.',
            body: `Trong nhóm gia đình trên Game9K, con tự bật “Cho ba mẹ đồng hành”. Từ đó ba mẹ thấy hôm nay con chơi game nào, bao nhiêu phút, và đặt được số phút mỗi ngày. Cách này công khai với cả hai bên, không phải theo dõi lén. Hiệu quả nhất vẫn là thỉnh thoảng chơi cùng nhau một ván.

## Ví dụ

Mẹ thấy con hay chơi Chip Trồng Vườn Đậu, tối đó mẹ hỏi: “Vì sao hoa trắng lại xuất hiện trở lại thế con?”
`,
            infobox: { 'Cách gọi khác': 'cho ba mẹ đồng hành' },
        },
        en: {
            title: 'Parents following along',
            summary: 'Parents following along means they know what their child plays and for how long, and set limits together.',
            body: `In a family group on Game9K, the child turns on “Let my parents follow along”. Parents then see which games were played today and for how many minutes, and can set a daily limit. It is open to both sides, not secret watching. What works best is still playing a round together now and then.

## Example

Mum sees that her son often plays Chip and the Pea Garden. That evening she asks: “So why did the white flowers come back?”
`,
            infobox: { 'Also called': 'let my parents follow along' },
        },
    },
    gameIds: ['g9k-pea-garden'],
    related: ['world/family-groups', 'glossary/screen-time-limit', 'glossary/invite-code', 'glossary/age-rating'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
