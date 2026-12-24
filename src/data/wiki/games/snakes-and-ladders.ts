import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'snakes-and-ladders',
    text: {
        vi: {
            title: 'Snakes and Ladders',
            summary: 'Snakes and Ladders là trò Rắn và thang quen thuộc: tung xúc xắc, leo thang, tránh rắn và về ô cuối trước.',
            body: `Snakes and Ladders là bản trên máy của trò cờ Rắn và thang quen thuộc. Mỗi người có một quân đi trên bàn ô số. Ai tới ô cuối cùng trước thì về nhất.

## Cách chơi

Chạm vào màn hình để tung xúc xắc, quân đi đúng số ô hiện ra. Dừng ở chân thang thì được leo lên. Dừng ở đầu rắn thì trượt xuống. Bạn chơi với máy hoặc với bạn bè.

## Mẹo cho người mới

- **Đừng buồn khi trượt xuống.** Con số do xúc xắc quyết định, không phải do bạn chơi dở.
- **Đếm nhẩm trước khi quân đi.** Bạn sẽ biết ngay mình sắp gặp thang hay rắn.
- **Chơi vui là chính.** Trò này không có nước đi nào để tính, nên hợp để trò chuyện cùng nhau.

## Dành cho ai

Game hợp với gia đình có bạn nhỏ đang tập đếm. Ai thích tự quyết định từng nước đi thì nên chọn cờ đam, cờ caro hay Ô ăn quan.

## Câu hỏi thường gặp

**Người chơi giỏi có thắng nhiều hơn không?** Không. Kết quả hoàn toàn theo xúc xắc, nên ai thắng cũng chỉ là chuyện vui.
`,
            infobox: { 'Chế độ': 'Chơi với máy hoặc với bạn bè', 'Luật': 'Đi theo số xúc xắc' },
        },
        en: {
            title: 'Snakes and Ladders',
            summary: 'Snakes and Ladders is the familiar board game: roll the die, climb ladders, avoid snakes and reach the last square.',
            body: `Snakes and Ladders is a digital version of the familiar board game. Each player has one piece on a board of numbered squares. Whoever reaches the last square first finishes first.

## How to play

Tap the screen to roll the die, and your piece moves that many squares. Stop at the foot of a ladder and you climb. Stop at the head of a snake and you slide down. Play the computer or your friends.

## Tips for new players

- **Do not mind sliding down.** The die picks the number; it says nothing about how well you play.
- **Count ahead before the piece moves.** You will know at once whether a ladder or a snake is coming.
- **Play it for fun.** There are no moves to plan, which leaves room to chat.

## Who is it for?

Families with young children who are learning to count. If you want to choose every move yourself, try checkers, Gomoku or Mandarin Square Capturing.

## Common questions

**Do better players win more often?** No. The die decides everything, so winning is just part of the fun.
`,
            infobox: { Modes: 'Against the computer or friends', Rules: 'Moves follow the die' },
        },
    },
    gameIds: ['snakes-and-ladders'],
    related: ['games/g9k-mandarin-square-capturing', 'games/g9k-gomoku'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
