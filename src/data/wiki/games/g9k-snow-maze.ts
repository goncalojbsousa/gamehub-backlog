import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-snow-maze',
    text: {
        vi: {
            title: 'Mê cung Giáng Sinh',
            summary: 'Mê cung Giáng Sinh là game tìm đường: đưa chim cánh cụt qua mê cung tuyết, nhặt chữ ghép thành một từ rồi tới cây thông.',
            body: `Mê cung Giáng Sinh là game tìm đường trong tuyết. Bạn dẫn một bạn chim cánh cụt đi nhặt từng quả châu có chữ, ghép đủ một từ về mùa Giáng Sinh rồi tới cây thông. Một lượt có 6 màn, càng về sau mê cung càng rộng, và lượt nào cũng là mê cung khác.

## Cách chơi

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Đi | Phím mũi tên hoặc W A S D | Vuốt theo hướng muốn đi |
| Xem gợi ý | H | Nút "Gợi ý" |

Mỗi lần vuốt, chim trượt theo lối đi, tự qua khúc cua và dừng ở ngã rẽ. Từ cần ghép nằm ở phía trên, chữ có viền vàng là chữ phải nhặt tiếp. Đủ chữ rồi thì cây thông mới nhận bạn.

Mỗi màn có 400 điểm gốc. Về nhanh hơn giờ chuẩn được 5 điểm mỗi giây, mỗi bông tuyết 25 điểm. Nhặt nhầm chữ bị trừ 40, xem gợi ý bị trừ 100.

## Mẹo cho người mới

- **Lấy chữ làm biển chỉ đường.** Các chữ của từ luôn nằm đúng thứ tự trên lối dẫn tới cây thông.
- **Thấy quả châu xám thì quay lại.** Đó là chữ không có trong từ, và nó luôn nằm trong ngõ cụt.
- **Vuốt trước khi tới ngã rẽ.** Game nhớ hướng bạn vừa vuốt, chim sẽ rẽ luôn mà không dừng lại.
- **Đã trễ thì cứ thong thả nhặt bông tuyết.** Quá giờ chuẩn không bị trừ điểm, nên từ lúc đó mỗi bông tuyết là 25 điểm thêm. Giờ chuẩn hiện trên thẻ kết quả cuối mỗi màn.

## Học được gì

Bạn nhỏ được nhận mặt chữ và đánh vần theo thứ tự. Bản tiếng Việt có những từ như SAO, CHUÔNG, BÔNG TUYẾT; bản tiếng Anh có STAR, CANDLE, SNOWFLAKE.

## Dành cho ai

Bạn nhỏ đang tập đọc có thể chơi vài màn đầu cùng người lớn. Người thích mê cung sẽ thấy vui hơn ở màn 5 và 6. Trò này mời tất cả mọi người, dù nhà bạn có đón Giáng Sinh hay không.

## Câu hỏi thường gặp

**Lạc đường thì có thua không?** Không. Bạn cứ đi tiếp tới khi tìm ra, và mỗi màn về tới đích được ít nhất 50 điểm.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '6 màn mỗi lượt, mê cung đổi mỗi lần', 'Điểm': 'Cộng điểm cả 6 màn' },
        },
        en: {
            title: 'Christmas Maze',
            summary: 'Christmas Maze is a path-finding game: guide a penguin through the snow, collect letters to spell a word, then reach the tree.',
            body: `Christmas Maze is a path-finding game in the snow. You guide a penguin to pick up baubles with letters on them, spell a word about the Christmas season and then reach the tree. A round has 6 levels, each wider than the last, and the mazes are different every time.

## How to play

| What to do | Computer | Phone |
| --- | --- | --- |
| Move | Arrow keys or W A S D | Swipe the way you want to go |
| See a hint | H | "Hint" button |

With one swipe the penguin slides along the path, rounds the bends by itself and stops where the path splits. The word to spell is at the top, and the letter ringed in gold is the one to pick up next. The tree only lets you finish once the word is complete.

Each level starts at 400 points. Every second under the target time adds 5, and each snowflake adds 25. A wrong letter costs 40 and a hint costs 100.

## Tips for new players

- **Use the letters as signposts.** The word's letters always lie in order on the path that leads to the tree.
- **Turn back at a grey bauble.** Its letter is not in the word, and it always sits in a dead end.
- **Swipe before you reach the turn.** The game remembers your last swipe, so the penguin turns without stopping.
- **Already late? Take your time over the snowflakes.** Going past the target time costs nothing, so from then on each one is simply 25 extra points. The card at the end of each level shows its target time.

## What you can learn

Young players practise recognising letters and spelling in order. The English game has words such as STAR, CANDLE and SNOWFLAKE, and the Vietnamese one has its own list.

## Who is it for?

Children who are learning to read can try the first levels with a grown-up. Maze fans will have more fun on levels 5 and 6. Everyone is welcome, whether or not your home celebrates Christmas.

## Common questions

**Can I lose by getting lost?** No. Keep going until you find the way; every finished level gives at least 50 points.
`,
            infobox: { Modes: '1 player', Stages: '6 per round, new mazes every time', Score: 'Total of all 6 levels' },
        },
    },
    gameIds: ['g9k-me-cung-giang-sinh'],
    newsSlugs: ['snow-maze-guide'],
    related: ['events/christmas-2026', 'games/g9k-snow-plow', 'games/g9k-winter-bells'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
