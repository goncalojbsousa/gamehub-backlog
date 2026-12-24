import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'friend-challenges',
    text: {
        vi: {
            title: 'Thách bạn',
            summary: 'Chơi một game có điểm, gửi link cho bạn bè, và họ có 7 ngày để vượt điểm của bạn trong đúng game đó.',
            body: `Thách bạn là cách đua điểm qua một đường link. Hai người không cần chơi cùng lúc, và không cần ở cùng một chỗ.

## Thách một người trong ba bước

1. Chơi một game có tính điểm.
2. Ở thẻ kết quả, bấm **Thách bạn**.
3. Gửi link qua Zalo, Messenger, Facebook, TikTok, hoặc đưa mã QR cho người bên cạnh quét.

Người nhận mở link, thấy điểm cần vượt, rồi bấm **Nhận thách đấu** để chơi đúng game đó.

## Luật

- Một lời thách có hiệu lực **7 ngày**. Trong thời gian đó, mọi lượt chơi sau khi nhận đều được tính.
- Điểm gửi đi phải là điểm thật mà bạn đã đạt. Máy chủ kiểm lại trước khi tạo link.
- Có game điểm càng cao càng tốt, có game càng thấp càng tốt, ví dụ game tính giờ. Trang thách đấu ghi rõ khi điểm thấp hơn là tốt hơn.
- Không cược, không giải thưởng. Chỉ để vui và để giỏi lên.

## Xem lại các lời thách

Trang **Thách đấu của tôi** có hai danh sách: lời bạn đã gửi, kèm số người nhận và số người vượt; và lời bạn đã nhận, kèm điểm tốt nhất của bạn. Khách xem được thách đấu trên máy đang dùng. Đăng nhập thì giữ được trên mọi máy.

## Game nào thách được?

Các game báo điểm về Game9K, trong đó có những game do Game9K tự làm. Nếu game không báo điểm, lượt chơi vẫn được tính XP nhưng thẻ kết quả không có điểm để gửi đi.
`,
            infobox: { 'Thời hạn': '7 ngày', 'Số người nhận': 'Bao nhiêu cũng được, qua cùng một link', 'Cần đăng nhập': 'Không' },
        },
        en: {
            title: 'Challenge a friend',
            summary: 'Play a game that keeps score, send the link, and your friends have 7 days to beat your score in the same game.',
            body: `Challenging a friend is a score race through a link. You do not have to play at the same time, or be in the same place.

## Three steps

1. Play a game that keeps score.
2. On the result card, tap **Challenge a friend**.
3. Send the link through Zalo, Messenger, Facebook or TikTok, or let someone nearby scan the QR code.

Your friend opens the link, sees the score to beat and accepts the challenge to play that very game.

## The rules

- A challenge is open for **7 days**. Every round played after accepting it counts.
- The score you send has to be one you really reached. The server checks it before making the link.
- In some games a higher score is better, in others a lower one is, such as games against the clock. The challenge page says so when lower is better.
- There is nothing to bet and nothing to win. It is for fun, and for getting better.

## Looking back

The **My challenges** page has two lists: the ones you sent, with how many people took them and how many beat you, and the ones you accepted, with your best score so far. Guests see the challenges of the device they are using. Sign in to keep them everywhere.

## Which games can I use?

Games that report their score to Game9K, including the ones Game9K makes itself. If a game does not report a score, the round still earns XP, but there is no score to send.
`,
            infobox: { 'Open for': '7 days', Challengers: 'Any number, through the same link', 'Sign-in needed': 'No' },
        },
    },
    gameIds: ['g9k-2048', 'g9k-tinh-nham', 'g9k-ran-san-moi'],
    related: ['world/leaderboards', 'world/daily-challenge', 'world/family-groups'],
    newsSlugs: ['merge-2048-guide', 'mental-math-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
