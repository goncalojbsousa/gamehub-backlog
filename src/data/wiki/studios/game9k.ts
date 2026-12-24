import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'studios',
    slug: 'game9k',
    text: {
        vi: {
            title: 'Đội Game9K',
            summary: 'Đội Game9K tuyển chọn game cho cổng game9k.com và tự làm một số game khoa học, câu đố có Chip góp mặt.',
            body: `Việc chính của Game9K là chọn game hay để bạn chạm một cái là chơi được. Bên cạnh đó, đội cũng tự làm một số game.

## Game do đội làm

Nhiều game có Chip dẫn đường và một chuyện khoa học thật phía sau. Ba game để bắt đầu:

- **Chip Thăm Tế Bào Lá:** chăm một tế bào lá và xem nó tự làm ra thức ăn.
- **Chip Ghép Phân Tử:** ghép nguyên tử thành những chất quen thuộc.
- **Đoàn Tàu Thời Gian:** xếp các mốc lịch sử theo thứ tự. Đọc thêm ở [trang wiki của game](/wiki/games/time-train).

## Dành cho studio khác

Studio làm game web có thể gửi game cho Game9K. Cách gửi và các yêu cầu nằm ở trang [Dành cho studio](/studio).
`,
            infobox: { 'Vai trò': 'Tuyển chọn và làm game', 'Trang web': 'game9k.com' },
        },
        en: {
            title: 'The Game9K team',
            summary: 'The Game9K team picks the games on game9k.com and makes some of its own, with Chip and real science inside.',
            body: `The main job of Game9K is choosing good games that open with one tap. On the side, the team makes a few games too.

## Games made by the team

Many of them have Chip as a guide and a true science story behind them. Three to start with:

- **Chip Visits a Leaf Cell:** look after a leaf cell and watch it make its own food.
- **Chip Builds Molecules:** join atoms into substances you know from home.
- **Time Train:** put moments of history in order. Read more on [the game's wiki page](/wiki/games/time-train).

## For other studios

Studios that make web games can send them to Game9K. How to do it, and what we ask for, is on the [studio page](/studio).
`,
            infobox: { Role: 'Choosing and making games', Website: 'game9k.com' },
        },
    },
    gameIds: ['g9k-leaf-cell', 'g9k-molecule-lab', 'g9k-time-train'],
    related: ['games/time-train', 'world/chip'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
