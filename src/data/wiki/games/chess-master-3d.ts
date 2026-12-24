import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'chess-master-3d',
    text: {
        vi: {
            title: 'Chess Master 3D',
            summary: 'Chess Master 3D là game cờ vua đấu với máy trên bàn cờ 3D, có thể đổi sang nhìn thẳng từ trên xuống.',
            body: `Chess Master 3D là game cờ vua cổ điển trên bàn cờ 3D. Bạn đấu với máy, và mục tiêu là chiếu hết vua đối thủ. Nếu quen nhìn sách cờ, bạn đổi sang góc 2D nhìn từ trên xuống.

## Cách chơi

Chọn quân rồi chọn ô muốn tới, chỉ cần chuột. Luật đi quân giống cờ vua bình thường.

## Mẹo cho người mới

- **Đưa mã và tượng ra sớm.** Quân còn nằm ở hàng cuối thì chưa giúp được gì.
- **Tranh các ô giữa bàn.** Quân đứng giữa đi được nhiều hướng hơn.
- **Nhập thành sớm.** Vua đứng nép sau hàng tốt an toàn hơn nhiều.
- **Đổi sang 2D khi khó nhìn.** Nhìn thẳng từ trên xuống thì đường chéo rõ hơn.

## Dành cho ai

Game hợp với người đã biết cách đi quân và muốn tập với máy. Muốn đấu với đối thủ từ dễ tới khó, bạn thử Cờ vua Thang Đấu của Game9K.

## Câu hỏi thường gặp

**Chơi hai người được không?** Nhà phát hành ghi đây là game một người đấu với máy. Hai người chung máy thì có Cờ vua 3D của Game9K.
`,
            infobox: { 'Chế độ': '1 người đấu với máy', 'Góc nhìn': '3D và 2D' },
        },
        en: {
            title: 'Chess Master 3D',
            summary: 'Chess Master 3D is chess against the computer on a 3D board, with a flat view from above if you prefer it.',
            body: `Chess Master 3D is classic chess on a 3D board. You play the computer, and the goal is to checkmate its king. If you are used to diagrams in chess books, switch to the 2D view from above.

## How to play

Choose a piece, then the square you want; a mouse is all you need. The pieces move as in regular chess.

## Tips for new players

- **Bring out knights and bishops early.** Pieces on the back row are not helping yet.
- **Fight for the middle squares.** A piece in the centre can go in more directions.
- **Castle early.** A king tucked behind pawns is much safer.
- **Switch to 2D when it is hard to see.** Diagonals are clearer from straight above.

## Who is it for?

Players who know how the pieces move and want to practise against a computer. To face opponents from easy to hard, try Chess Ladder on Game9K.

## Common questions

**Can two people play?** The publisher lists it as one player against the computer. For two people on one device there is Chess 3D by Game9K.
`,
            infobox: { Modes: '1 player against the computer', Views: '3D and 2D' },
        },
    },
    gameIds: ['chess-master-3d'],
    related: ['games/g9k-chess-3d', 'games/g9k-chess-ladder'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
