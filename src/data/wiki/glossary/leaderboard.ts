import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'leaderboard',
    text: {
        vi: {
            title: 'Bảng xếp hạng',
            summary: 'Bảng xếp hạng là danh sách điểm của nhiều người trong cùng một game, xếp từ tốt nhất trở xuống.',
            body: `Bạn có thể xem theo ngày, theo tuần hoặc từ trước tới nay, trong nhóm của mình hay trên toàn Game9K. Thứ hạng chỉ để vui và học hỏi, không có tiền hay giải thưởng. Nếu bảng chung quá đông, so với nhóm bạn hoặc với chính mình tuần trước thường vui hơn.

## Ví dụ

Tuần này bạn đứng thứ 3 trong nhóm gia đình ở game Tính nhẩm 60 giây, ngay sau bố và chị.
`,
        },
        en: {
            title: 'Leaderboard',
            summary: 'A leaderboard is a list of many players’ scores in the same game, from the best down.',
            body: `You can view it by day, by week or for all time, within your group or across Game9K. A place on it is for fun and for learning, with no money or prizes. If the big board feels crowded, comparing with your group or with yourself last week is often more fun.

## Example

This week you are third in your family group in 60-Second Mental Math, right behind your dad and your sister.
`,
            infobox: { 'Also called': 'ranking' },
        },
    },
    gameIds: ['g9k-tinh-nham'],
    related: ['world/leaderboards', 'glossary/personal-best', 'glossary/challenge-a-friend', 'glossary/nickname'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
