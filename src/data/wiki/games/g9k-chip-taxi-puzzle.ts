import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-chip-taxi-puzzle',
    text: {
        vi: {
            title: 'Chip Taxi Xếp Xe',
            summary: 'Chip Taxi Xếp Xe là game xếp hình: trượt từng chiếc xe trong bãi đỗ chật để taxi vàng của Chip ra được cổng.',
            body: `Chip Taxi Xếp Xe là game xếp hình trên một bãi đỗ 6×6 ô chật kín. Taxi vàng của Chip bị kẹt bên trong. Bạn trượt các xe khác ra chỗ trống để taxi tới được cổng bên phải.

## Cách chơi

Kéo một chiếc xe để nó trượt, bằng chuột hay bằng ngón tay đều được. Xe nằm ngang chỉ đi ngang, xe nằm dọc chỉ đi dọc. Thùng hàng thì đứng yên.

Trên bàn phím, phím cách chọn xe, phím mũi tên đẩy xe, Z đi lùi, R làm lại, H xem gợi ý.

Có 40 màn trong bốn chặng: Phố nhỏ, Chợ đêm, Ga tàu và Sân bay. Mỗi màn ghi số nước tối thiểu. Đi đúng số đó là được ba sao. Bạn có thể đổi giữa bàn 2D và 3D bất cứ lúc nào.

## Mẹo cho người mới

- **Lần ngược từ cổng.** Xe nào chắn taxi? Xe đó cần chỗ nào? Ai đang đứng ở chỗ ấy? Trả lời xong ba câu là bạn có kế hoạch.
- **Taxi cũng biết lùi.** Từ màn 4 trở đi, phần lớn các màn cần lùi taxi ít nhất một lần nếu muốn đi ít nước nhất.
- **Một xe trượt liền nhau chỉ tính một nước.** Bạn đẩy xe một ô, rồi đẩy tiếp chính xe đó thêm hai ô, game vẫn đếm là một. Đổi sang xe khác mới sang nước mới.
- **Nhìn hướng gợi ý rồi tự nghĩ tiếp.** "Gợi ý" chỉ ra nước tiếp theo trên con đường ngắn nhất. Dùng rồi thì màn đó tối đa hai sao.

## Dành cho ai

Cả nhà chơi được. Mấy màn đầu chỉ cần 2 tới 5 nước, hợp với bạn nhỏ. Chặng Sân bay cần từ 32 nước trở lên, đủ làm người lớn phải nghĩ lâu.

## Câu hỏi thường gặp

**Kẹt một màn thì sao?** Hãy thử màn khác. Giải xong một màn sẽ mở tới ba màn phía sau nó.

**Đã xem gợi ý, làm sao lấy sao thứ ba?** Bấm "Làm lại" chưa đủ, vì game vẫn nhớ bạn đã xem gợi ý. Hãy giải xong, bấm "Chơi lại màn này" rồi tự đi.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '40', 'Điểm': 'Càng ít nước càng cao, màn sau nhiều điểm hơn' },
        },
        en: {
            title: 'Chip Taxi Puzzle',
            summary: 'Chip Taxi Puzzle is a sliding puzzle: move the cars in a packed car park until Chip\'s yellow taxi can reach the gate.',
            body: `Chip Taxi Puzzle is a sliding puzzle in a packed 6×6 car park. Chip's yellow taxi is stuck inside. You slide the other cars into empty spaces until the taxi can reach the gate on the right.

## How to play

Drag a car to slide it, with a mouse or a finger. Cars lying sideways only go sideways, and upright cars only go up and down. Crates never move.

On a keyboard, Space picks a car, the arrow keys move it, Z undoes, R restarts and H shows a hint.

There are 40 levels in four chapters: Little Street, Night Market, Train Station and Airport. Each level shows the fewest moves possible. Match that number for three stars. You can switch between the 2D and 3D boards at any time.

## Tips for new players

- **Work back from the gate.** Which car blocks the taxi? What space does it need? Who is standing there? Answer those three and you have a plan.
- **The taxi can back up too.** From level 4 on, most levels need the taxi to reverse at least once if you want the fewest moves.
- **Sliding the same car again is still one move.** Push a car one square, then push that same car two more, and the game counts one. A new move starts when you pick another car.
- **Take a hint, then think on.** "Hint" shows the next move on a shortest way out. Once you use it, that level gives two stars at most.

## Who is it for?

The whole family. The first few levels take only 2 to 5 moves, which suits young children. The Airport chapter needs 32 moves or more, enough to keep a grown-up thinking.

## Common questions

**What if I am stuck?** Try another level. Solving one opens up to three levels after it.

**I used a hint. How do I get the third star?** "Restart" is not enough, because the game still remembers the hint. Finish the level, press "Replay this level" and solve it on your own.
`,
            infobox: { Mode: '1 player', Levels: '40', Score: 'Fewer moves score more, later levels are worth more' },
        },
    },
    gameIds: ['g9k-chip-taxi-puzzle'],
    newsSlugs: ['chip-taxi-puzzle-guide'],
    related: ['world/chip', 'games/g9k-chip-courier', 'games/g9k-river-detective'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
