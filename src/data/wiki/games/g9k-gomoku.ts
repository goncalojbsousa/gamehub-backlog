import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-gomoku',
    text: {
        vi: {
            title: 'Cờ caro',
            summary: 'Cờ caro là game xếp năm dấu liền nhau trên bàn kẻ ô, theo hàng ngang, dọc hoặc chéo. Đấu máy ba mức hoặc hai người chung máy.',
            body: `Cờ caro là trò đặt dấu X và O lên bàn kẻ ô, như vẫn chơi trên giấy vở. Ai có năm dấu liền nhau trước thì thắng, tính cả hàng ngang, hàng dọc và đường chéo. Bạn có thể đấu với máy hoặc với người ngồi cạnh.

## Cách chơi

Chọn "Dễ", "Vừa" hoặc "Khó" rồi bấm "Bắt đầu". Bạn cầm dấu X và đi trước. Chạm hoặc bấm vào một ô trống để đặt dấu, máy sẽ đáp lại bằng một dấu O. Trên máy tính, bạn cũng có thể dùng phím mũi tên để chọn ô và Enter để đặt.

Thắng mức Dễ được 1.000 điểm, Vừa 2.000 và Khó 3.000, cộng thêm 20 điểm cho mỗi nước dưới 60. Vì vậy thắng sớm thì điểm cao hơn.

Chọn "2 người cùng máy" thì hai bạn thay nhau đặt X và O, ván sau đổi người đi trước.

## Mẹo cho người mới

- **Chặn khi máy có ba dấu hở hai đầu.** Cho máy thử 60 ván ở mức Dễ, người chơi chỉ chặn khi đã có bốn dấu thắng 25 ván. Chặn từ lúc ba dấu thì thắng 56 ván.
- **Có bốn dấu liền thì đi nốt trước đã.** Hãy tìm nước thắng của mình trước, rồi mới tới nước chặn.
- **Tạo hai hàng ba cắt nhau.** Đặt một dấu để có hai hàng ba dấu cùng hở hai đầu, máy chỉ chặn được một hàng. Thử năm lần với mức Khó, máy đều không gỡ kịp.
- **Đặt dấu có ích cho hai việc.** Ô tốt nhất thường vừa nối hàng của bạn, vừa cản hàng của máy.

## Dành cho ai

Luật học một phút là xong, nên bạn nhỏ và ông bà chơi chung được. Mức Khó dành cho người thích tính trước vài nước.

## Câu hỏi thường gặp

**Bị chặn hai đầu mà đủ năm dấu thì có thắng không?** Có. Trong game này, năm dấu liền nhau là thắng, dù hai đầu đã bị chặn. Sáu dấu liền nhau cũng được tính.

**Vì sao bàn cờ trên điện thoại khác máy tính?** Game chọn số ô theo màn hình để ô nào cũng đủ to mà chạm. Màn hình rộng thì có bàn 15×15.
`,
            infobox: { 'Chế độ': 'Đấu máy 3 mức, hoặc 2 người cùng máy', 'Một lượt': 'Một ván, không tính giờ', 'Điểm': 'Theo mức và số nước, càng ít nước càng cao' },
        },
        en: {
            title: 'Gomoku (Five in a Row)',
            summary: 'Gomoku is a five-in-a-row game on a squared board: across, down or diagonal. Play the computer at three levels or a friend on one device.',
            body: `Gomoku is a game of X and O on a squared board, just like the one played on school notepaper. The first to line up five marks wins, whether across, down or on a diagonal. You can play the computer or the person next to you.

## How to play

Choose "Easy", "Medium" or "Hard" and press "Start". You are X and go first. Tap or click an empty square to place your mark, and the computer answers with an O. On a computer you can also move with the arrow keys and place with Enter.

A win is worth 1,000 points on Easy, 2,000 on Medium and 3,000 on Hard, plus 20 for every move under 60. So an early win scores more.

With "2 players, 1 device" you take turns placing X and O, and the other player starts the next game.

## Tips for new players

- **Block a row of three that is open at both ends.** In a 60-game computer test on Easy, a player who waited until there were four won 25 games. One who blocked at three won 56.
- **If you have four in a row, finish it.** Look for your own winning move first, and only then for a block.
- **Make two crossing threes.** Place one mark that completes two rows of three, both open at the ends, and the computer can stop only one of them. We tried it five times against Hard, and it never got out in time.
- **Look for a mark that does two jobs.** The best square often extends your row and gets in the way of the other one.

## Who is it for?

The rules take a minute, so children and grandparents can play together. Hard is for people who like to plan several moves ahead.

## Common questions

**Does five in a row count if both ends are blocked?** Yes. In this game five in a row wins even with a block at each end. Six in a row counts too.

**Why is the board different on a phone?** The game picks the number of squares to fit the screen, so each one is big enough to tap. A large screen gets a 15×15 board.
`,
            infobox: { Modes: 'Computer at 3 levels, or 2 players on one device', 'One round': 'One game, no clock', Score: 'By level and moves, fewer moves score more' },
        },
    },
    gameIds: ['g9k-co-caro'],
    newsSlugs: ['gomoku-guide'],
    related: ['games/g9k-mandarin-square-capturing', 'games/g9k-chess-3d'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
