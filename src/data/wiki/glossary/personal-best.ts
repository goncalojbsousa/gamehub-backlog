import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'personal-best',
    text: {
        vi: {
            title: 'Kỷ lục cá nhân',
            summary: 'Kỷ lục cá nhân là kết quả tốt nhất của chính bạn trong một game, dùng để so mình hôm nay với mình hôm qua.',
            body: `Phần lớn game tính điểm càng cao càng tốt. Riêng game tính giờ thì ngược lại: càng nhanh càng tốt. Phá kỷ lục cá nhân không cần giỏi hơn ai khác, chỉ cần tiến bộ hơn chính mình.

## Ví dụ

Lần trước bạn giải xong bàn Dò mìn trong 95 giây, hôm nay còn 88 giây. 88 giây là kỷ lục cá nhân mới của bạn.
`,
            infobox: { 'Cách gọi khác': 'kỷ lục, điểm cao nhất' },
        },
        en: {
            title: 'Personal best',
            summary: 'A personal best is your own top result in a game, a way to compare yourself today with yourself yesterday.',
            body: `In most games a higher score is better. In timed games it is the other way round: faster is better. Beating your personal best does not mean beating anyone else, only doing better than you did before.

## Example

Last time you cleared a Minesweeper board in 95 seconds, and today it took 88. Your new personal best is 88 seconds.
`,
            infobox: { 'Also called': 'best score, record' },
        },
    },
    gameIds: ['g9k-do-min'],
    related: ['glossary/play-round', 'glossary/leaderboard', 'glossary/challenge-a-friend'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
