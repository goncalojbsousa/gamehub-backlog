import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-chess-ladder',
    text: {
        vi: {
            title: 'Cờ vua Thang Đấu',
            summary: 'Cờ vua Thang Đấu là game cờ vua với tám đối thủ máy, mỗi người một lối đánh. Thắng người này thì mở khoá người kế tiếp.',
            body: `Cờ vua Thang Đấu là game cờ vua có tám đối thủ máy xếp từ dễ tới khó. Mỗi người có tên, câu chuyện và lối đánh riêng: Bé Su mới học cờ, Ông Đức là cao thủ quán cà phê. Bạn thắng ai thì được gặp người kế tiếp.

## Cách chơi

Bấm "Vào đấu" trên thẻ của đối thủ. Bạn cầm quân trắng và đi trước. Chạm hoặc bấm vào một quân, rồi chọn ô có chấm xanh. Kéo để xoay bàn 3D, hoặc bấm "Bàn 2D" để nhìn từ trên xuống. Trên máy tính, phím mũi tên và Enter cũng dùng được.

Đi nhầm thì bấm "Đi lại", mỗi ván được 3 lần. Muốn dừng thì bấm "Xin thua" hai lần.

Thắng đối thủ càng mạnh và càng ít nước thì điểm càng cao. Số Elo trên thẻ, từ 600 tới 2000, là ước lượng để bạn so các đối thủ với nhau.

## Mẹo cho người mới

- **Đọc thẻ trước khi đấu.** Dòng lối đánh nói đúng điều sẽ xảy ra. Bé Su chẳng hạn: trong 25 ván thử, có 24 ván hậu ra trận ngay sáu nước đầu.
- **Tìm quân không ai giữ.** Bé Su hay quên giữ quân: cứ khoảng bốn lượt thì có một lượt bạn ăn được quân mà không mất gì.
- **Dùng "Đi lại" khi lỡ mất quân lớn.** Khi thắng, mỗi lần đi lại chỉ trừ 100 điểm. Thắng Bé Su trong 20 nước được 1.600 điểm, đi lại cả ba lần vẫn còn 1.300.
- **Chưa thắng được người mới thì đấu lại người cũ.** Ai đã mở khoá thì đấu lại lúc nào cũng được, thua không bị khoá lại.

## Học được gì

"Bảng ghi nước" ghi ván đấu bằng ký hiệu cờ vua quốc tế. N là mã, B là tượng, R là xe, Q là hậu, K là vua, còn tốt chỉ ghi tên ô. Chơi vài ván là bạn đọc được những dòng như e4 hay Nf3.

## Dành cho ai

Game hợp với người đã biết cách đi quân và muốn có mục tiêu để tiến dần. Chưa biết gì về cờ thì các chấm xanh vẫn chỉ cho bạn quân nào đi được đâu.

## Câu hỏi thường gặp

**Thành tích lưu ở đâu?** Trên trình duyệt của máy bạn đang chơi. Đổi máy hoặc xoá dữ liệu trình duyệt thì thang đấu bắt đầu lại.

**Hoà có mở khoá người kế không?** Không, phải thắng mới mở.
`,
            infobox: { 'Chế độ': '1 người đấu máy', 'Số màn': '8 đối thủ, mở khoá lần lượt', 'Điểm': 'Theo Elo đối thủ và số nước' },
        },
        en: {
            title: 'Chess Ladder',
            summary: 'Chess Ladder is a chess game with eight computer opponents, each with their own style. Beat one to unlock the next.',
            body: `Chess Ladder is a chess game with eight computer opponents, lined up from easy to hard. Each has a name, a story and a way of playing: Little Su has only just learned, while Grandpa Duc is the master of the street café. Beat one and you get to meet the next.

## How to play

Press "Play" on an opponent's card. You have the white pieces and move first. Tap or click a piece, then a square with a green dot. Drag to turn the 3D board, or press "2D board" to look straight down. On a computer, the arrow keys and Enter work too.

Made a slip? Press "Undo", up to 3 times per game. To stop, press "Resign" twice.

The stronger the opponent and the fewer your moves, the higher your score. The Elo number on each card, from 600 to 2000, is an estimate to help you compare them.

## Tips for new players

- **Read the card before you play.** The style line tells you what is coming. Take Little Su: in 24 of 25 test games her queen was out within the first six moves.
- **Look for unguarded pieces.** Little Su often forgets to protect hers: on about one turn in four there is a piece you can take for free.
- **Use "Undo" when you drop a big piece.** Each one costs only 100 points when you win. Beating Little Su in 20 moves is worth 1,600, and still 1,300 with all three undos.
- **Stuck on someone new? Replay someone you have met.** Unlocked opponents stay open, and losing never locks them again.

## What you can learn

The "Moves" list records the game in international chess notation. N is a knight, B a bishop, R a rook, Q a queen and K a king, while pawns show only the square. After a few games you can read lines such as e4 or Nf3.

## Who is it for?

People who know how the pieces move and want a goal to work toward. If chess is new to you, the green dots still show where each piece can go.

## Common questions

**Where is my progress kept?** In the browser on the device you are using. If you change device or clear the browser's data, the ladder starts again.

**Does a draw unlock the next opponent?** No, only a win does.
`,
            infobox: { Modes: '1 player against the computer', Stages: '8 opponents, unlocked one by one', Score: 'By opponent Elo and number of moves' },
        },
    },
    gameIds: ['g9k-co-vua-thang-dau'],
    newsSlugs: ['chess-ladder-guide'],
    related: ['games/g9k-chess-3d', 'games/g9k-gomoku'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
