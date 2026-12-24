import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'day-streak',
    text: {
        vi: {
            title: 'Chuỗi ngày',
            summary: 'Chuỗi ngày đếm số ngày liên tiếp bạn có chơi trên Game9K, và có sẵn ngày nghỉ.',
            body: `Mỗi tuần có một ngày nghỉ tự động, nên nghỉ một hôm thì chuỗi vẫn còn. Nếu chuỗi dừng lại, bạn không mất XP hay cấp bậc, chỉ bắt đầu đếm lại từ đầu. Chơi ít mà đều vẫn tốt hơn cố chơi khi đang mệt.

## Ví dụ

Bạn chơi từ thứ Hai tới thứ Năm, thứ Sáu về quê, thứ Bảy chơi tiếp. Chuỗi ngày của bạn vẫn còn.
`,
            infobox: { 'Cách gọi khác': 'chuỗi ngày chơi' },
        },
        en: {
            title: 'Day streak',
            summary: 'A day streak counts how many days in a row you have played on Game9K, with rest days built in.',
            body: `There is one automatic rest day each week, so a day off does not end your streak. If it does stop, you lose no XP and no rank; the count simply starts again. Playing a little and often is better than pushing on when you are tired.

## Example

You play from Monday to Thursday, visit family on Friday and play again on Saturday. Your streak is still going.
`,
            infobox: { 'Also called': 'streak' },
        },
    },
    related: ['glossary/daily-challenge', 'glossary/eye-rest'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
