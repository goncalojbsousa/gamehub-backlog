import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'events',
    slug: 'christmas-2026',
    text: {
        vi: {
            title: 'Mùa Giáng Sinh 2026',
            summary: '14 ngày từ 18/12 đến 31/12/2026, mỗi ngày một game tuyển chọn. Ai cũng tham gia được, miễn phí.',
            body: `Mùa Giáng Sinh 2026 là sự kiện 14 ngày trên Game9K. Mỗi ngày có một game tuyển chọn làm thử thách. Thông điệp của mùa rất giản dị: **thương yêu nhau**. Ai cũng được mời, dù bạn có đón Giáng Sinh hay không.

## Cách tham gia

1. Mở [trang Sự kiện](/events) và chọn Mùa Giáng Sinh 2026.
2. Chơi game trong ngày và hoàn thành thử thách.
3. Rủ nhóm bạn hay gia đình chơi cùng để có bảng điểm của nhóm.

Game mới mở lúc 0 giờ, theo giờ Việt Nam.

## Cách tính điểm

| Việc làm | Điểm sự kiện |
| --- | --- |
| Hoàn thành thử thách trong ngày | +100 |
| Mỗi lượt chơi trong ngày | +10, tối đa +50 mỗi ngày |

Điểm chỉ để so vui với nhóm bạn. Hoàn thành thử thách ở **10 ngày** bất kỳ trong 14 ngày thì bạn có huy hiệu "Mùa Giáng Sinh 2026". Bỏ lỡ vài ngày vẫn kịp.

Sự kiện không có giải thưởng, không mất phí, không cá cược.

## Game của mùa

Game nổi bật là **Xe ủi tuyết**: cùng [Chip](/wiki/world/chip) dọn tuyết trên một hành tinh 3D, chơi một mình hoặc cùng tối đa 4 người. Kệ của mùa còn có Đấu pháo tuyết, Chip Rung Chuông Đêm Đông và các game tuyển chọn khác.

## Cùng mùa này

- [Đêm Giáng Sinh](/wiki/events/christmas-eve-2026) (23/12/2026 đến 10/01/2027): ba chặng làm việc tốt cùng nhau.
- **Hội làm game Giáng Sinh 2026** cho studio, chủ đề "Món quà trao tay": nhận bài từ 23/12/2026 đến hết 04/01/2027; người chơi chơi thử từ 08/01 đến 18/01/2027.
`,
            infobox: { 'Bắt đầu': '18/12/2026', 'Kết thúc': '31/12/2026', 'Huy hiệu': 'Xong thử thách 10 trong 14 ngày', 'Chi phí': 'Miễn phí', 'Giải thưởng': 'Không có' },
        },
        en: {
            title: 'Christmas Season 2026',
            summary: '14 days from 18 to 31 December 2026, with one selected game a day. Free, and open to everyone.',
            body: `Christmas Season 2026 is a 14-day event on Game9K. Each day brings one selected game as a challenge. The message of the season is a simple one: **love one another**. Everybody is invited, whether or not you celebrate Christmas.

## How to join in

1. Open the [Events page](/events) and choose Christmas Season 2026.
2. Play the game of the day and finish its challenge.
3. Invite your friends or family to play too, and your group gets its own board.

A new game opens at midnight, Vietnam time.

## How points work

| What you do | Event points |
| --- | --- |
| Finish the day's challenge | +100 |
| Each round played that day | +10, up to +50 a day |

Points are only for friendly comparison within your group. Finish the challenge on any **10 of the 14 days** and you earn the "Christmas Season 2026" badge. You can miss a few days and still make it.

There are no prizes, no fees and no betting.

## Games of the season

The headline game is **Snow Plow**: clear a snowy 3D planet with [Chip](/wiki/world/chip), alone or with up to 4 players. The season's shelf also has Snowball Duel, Chip Rings the Winter Bells and other selected games.

## Also this season

- [Christmas Eve](/wiki/events/christmas-eve-2026) (23 December 2026 to 10 January 2027): three chapters of doing something good together.
- **The Christmas 2026 Game Jam** for studios, on the theme "A gift for someone": entries from 23 December 2026 to 4 January 2027, with the games open to players from 8 to 18 January 2027.
`,
            infobox: { Starts: '18 December 2026', Ends: '31 December 2026', Badge: 'Challenges on 10 of the 14 days', Price: 'Free', Prizes: 'None' },
        },
    },
    gameIds: ['g9k-xe-ui-tuyet', 'g9k-dau-phao-tuyet', 'g9k-winter-bells'],
    related: ['events/christmas-eve-2026', 'events/lunar-new-year-2027', 'world/daily-challenge'],
    newsSlugs: ['snow-plow-guide', 'snow-duel-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
