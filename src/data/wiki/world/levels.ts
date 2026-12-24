import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'levels',
    text: {
        vi: {
            title: 'Con đường Gieo Sáng: 9 cấp bậc',
            summary: 'Chín cấp bậc của người chơi Game9K, từ Hạt Giống tới Người Gieo Ánh Sáng, và cách kiếm XP để lên cấp.',
            body: `Chơi game trên Game9K thì bạn có XP, tức là điểm kinh nghiệm. Đủ XP thì bạn lên cấp. Có chín cấp, gọi chung là **Con đường Gieo Sáng**.

## Chín cấp

| Cấp | Danh hiệu | Từ |
| --- | --- | --- |
| 1 | Hạt Giống | 0 XP |
| 2 | Mầm Xanh | 100 XP |
| 3 | Người Tập Sự | 400 XP |
| 4 | Người Khám Phá | 1.225 XP |
| 5 | Người Giữ Vườn | 2.500 XP |
| 6 | Người Thắp Đèn | 4.900 XP |
| 7 | Người Dẫn Đường | 9.025 XP |
| 8 | Ngôi Sao Sáng | 15.625 XP |
| 9 | Người Gieo Ánh Sáng | 25.600 XP |

Những cấp đầu lên nhanh, các cấp sau cần nhiều thời gian hơn. XP không bao giờ giảm, nên bạn không bao giờ bị xuống cấp.

## Cách kiếm XP

| Việc làm | XP | Giới hạn |
| --- | --- | --- |
| Chơi xong một lượt | +2 | 20 lần mỗi ngày |
| Thử một game mới | +5 | 5 lần mỗi ngày |
| Phá kỷ lục của chính mình | +5 | 5 lần mỗi ngày |
| Xong [thử thách ngày](/wiki/world/daily-challenge) | +20 | 1 lần mỗi ngày |
| Chuỗi 7, 30 và 100 ngày | +30 | Ở mỗi mốc |
| Đánh dấu một game là đang chơi | +5 | Mỗi game 1 lần mỗi ngày |
| Đánh dấu một game là đã hoàn thành | +30 | Mỗi game 1 lần |
| Viết đánh giá | +10 | Mỗi game 1 lần |

XP thưởng cho việc bạn làm được, không thưởng cho số giờ ngồi trước màn hình. Vì vậy phần lớn việc có giới hạn mỗi ngày.

## Chuỗi ngày

Chuỗi ngày đếm số ngày bạn có chơi. Mỗi tuần có một ngày nghỉ tự động không làm đứt chuỗi. Chuỗi có dừng lại thì XP và cấp của bạn vẫn còn nguyên.

## Khách có lên cấp không?

Có. Khách chưa đăng nhập vẫn có XP, và tiến trình nằm trên máy đang dùng. Đăng nhập thì giữ được khi đổi máy.
`,
            infobox: { 'Số cấp': '9', 'Cấp đầu': 'Hạt Giống', 'Cấp cao nhất': 'Người Gieo Ánh Sáng', 'XP tới cấp 9': '25.600' },
        },
        en: {
            title: "The Light Sower's Path: 9 levels",
            summary: 'The nine player levels of Game9K, from Seed to Light Sower, and how to earn the XP that takes you there.',
            body: `Playing games on Game9K earns you XP, or experience points. Enough XP takes you up a level. There are nine levels, together called **the Light Sower's Path**.

## The nine levels

| Level | Title | From |
| --- | --- | --- |
| 1 | Seed | 0 XP |
| 2 | Green Sprout | 100 XP |
| 3 | Apprentice | 400 XP |
| 4 | Explorer | 1,225 XP |
| 5 | Gardener | 2,500 XP |
| 6 | Lamplighter | 4,900 XP |
| 7 | Guide | 9,025 XP |
| 8 | Bright Star | 15,625 XP |
| 9 | Light Sower | 25,600 XP |

The first levels come quickly; the later ones take longer. XP never goes down, so you can never drop a level.

## How to earn XP

| What you do | XP | Limit |
| --- | --- | --- |
| Finish a round | +2 | 20 times a day |
| Try a new game | +5 | 5 times a day |
| Beat your own record | +5 | 5 times a day |
| Finish the [daily challenge](/wiki/world/daily-challenge) | +20 | Once a day |
| Reach a 7, 30 or 100 day streak | +30 | At each milestone |
| Mark a game as playing | +5 | Once per game per day |
| Mark a game as completed | +30 | Once per game |
| Write a review | +10 | Once per game |

XP rewards what you manage to do, not the hours you spend in front of a screen. That is why most of these have a daily limit.

## Streaks

A streak counts the days you play. One rest day a week is automatic and does not break it. If a streak does end, your XP and your level stay exactly as they were.

## Can guests level up?

Yes. Guests earn XP too, and it is kept on the device they are using. Sign in to keep it when you change devices.
`,
            infobox: { Levels: '9', 'First level': 'Seed', 'Top level': 'Light Sower', 'XP for level 9': '25,600' },
        },
    },
    related: ['world/daily-challenge', 'world/solar-system-journey', 'world/leaderboards'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
