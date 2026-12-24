import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'racing-game',
    text: {
        vi: {
            title: 'Game đua xe',
            summary: 'Game đua xe là thể loại mà bạn lái xe và cố về đích nhanh, hoặc giao hàng kịp giờ.',
            body: `Đi nhanh chưa đủ, chọn đường đi và phanh trước khúc cua mới quyết định kết quả. Lái trong game khác xa lái thật: ngoài đời luôn có luật giao thông, dây an toàn và người lớn cầm lái.

## Ví dụ

Trong Chip Giao Hàng, bạn lái xe qua thị trấn kênh đào và giao từng món đúng thứ tự trước khi hết giờ.
`,
            infobox: { 'Cách gọi khác': 'đua xe' },
        },
        en: {
            title: 'Racing game',
            summary: 'A racing game is a genre where you drive and try to finish fast or deliver something on time.',
            body: `Speed alone is not enough: choosing your route and braking before a bend decide the result. Driving in a game is very different from the real thing, where there are always traffic rules, seat belts and a grown-up at the wheel.

## Example

In Chip Courier, you drive through a canal town and deliver each parcel in the right order before time runs out.
`,
        },
    },
    gameIds: ['g9k-chip-courier'],
    related: ['glossary/game-genre', 'glossary/action-game'],
    newsSlugs: ['chip-courier-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
