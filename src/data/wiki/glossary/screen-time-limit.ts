import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'screen-time-limit',
    text: {
        vi: {
            title: 'Giới hạn giờ chơi',
            summary: 'Giới hạn giờ chơi là số phút tối đa được chơi trong một ngày, để còn thời gian cho việc khác.',
            body: `Trên Game9K, tài khoản dưới 18 tuổi chơi tối đa 60 phút mỗi game và 180 phút mỗi ngày. Trong nhóm gia đình, ba mẹ có thể đặt mức thấp hơn. Còn 10 phút thì trang báo trước, để bạn kịp chơi nốt lượt đang dở.

## Ví dụ

Cả nhà thống nhất mỗi ngày 45 phút, sau khi làm xong bài tập. Hết giờ thì ra sân đá bóng.
`,
            infobox: { 'Cách gọi khác': 'giới hạn thời gian chơi' },
        },
        en: {
            title: 'Screen time limit',
            summary: 'A screen time limit is the most minutes you may play in a day, so there is time left for other things.',
            body: `On Game9K, accounts under 18 can play up to 60 minutes per game and 180 minutes a day. In a family group, parents can set less. A notice appears 10 minutes before the end so you can finish your round.

## Example

The family agrees on 45 minutes a day, after homework. When the time is up, everyone goes outside to play football.
`,
            infobox: { 'Also called': 'play-time limit' },
        },
    },
    related: ['world/family-groups', 'glossary/eye-rest', 'glossary/parent-companion', 'glossary/age-rating'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
