import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'challenge-a-friend',
    text: {
        vi: {
            title: 'Thách bạn',
            summary: 'Thách bạn là cách gửi điểm của bạn cho người quen bằng một đường link, để họ thử vượt qua.',
            body: `Bạn chơi xong một game có điểm, bấm “Thách bạn” ở thẻ kết quả rồi gửi link. Người nhận mở link, chơi đúng game đó và xem mình có vượt được không. Hai người không cần chơi cùng lúc, cũng không cần ở cùng nơi.

## Ví dụ

Bạn được 2.400 điểm Ghép số 2048, gửi link cho bà. Tối đó bà chơi thử, được 2.650 điểm và gửi lại lời thách.
`,
            infobox: { 'Cách gọi khác': 'thách đấu' },
        },
        en: {
            title: 'Challenge a friend',
            summary: 'Challenge a friend is a way to send your score to someone you know with a link, so they can try to beat it.',
            body: `Finish a game that keeps score, press “Challenge a friend” on the result card and send the link. The other person opens it, plays the same game and sees whether they can do better. You do not have to play at the same time or be in the same place.

## Example

You score 2,400 in 2048 Number Merge and send the link to your grandmother. That evening she scores 2,650 and challenges you back.
`,
            infobox: { 'Also called': 'friend challenge' },
        },
    },
    gameIds: ['g9k-2048'],
    related: ['world/friend-challenges', 'glossary/personal-best', 'glossary/leaderboard', 'glossary/daily-challenge'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
