import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'explainable-minesweeper',
    text: {
        vi: {
            title: 'Explainable Minesweeper',
            summary: 'Explainable Minesweeper là game dò mìn giải được hoàn toàn bằng suy luận, có nút gợi ý giải thích từng bước.',
            body: `Explainable Minesweeper là game dò mìn không bắt bạn đoán mò. Bàn nào cũng giải được chỉ bằng suy luận từ các con số. Khi bí, nút gợi ý không chỉ nói ô nào mà còn giải thích vì sao.

## Cách chơi

Mỗi con số cho biết có bao nhiêu quả mìn ở các ô kề bên. Bạn dựa vào đó để mở ô an toàn và chừa lại ô có mìn. Nút Hint ở phía trên màn hình; lời giải thích hiện ra ở phía dưới.

## Mẹo cho người mới

- **Bắt đầu từ góc và mép.** Ở đó mỗi số có ít ô kề bên hơn nên dễ suy ra hơn.
- **So hai số đứng cạnh nhau.** Phần ô chung của chúng thường cho biết ô nào an toàn.
- **Nghĩ xong rồi mới bấm gợi ý.** Sau đó so cách nghĩ của bạn với lời giải thích.
- **Đừng đoán.** Nếu thấy phải đoán, tức là còn một manh mối bạn chưa nhìn ra.

## Học được gì

Bạn tập suy luận từng bước: từ điều đã biết rút ra điều chắc chắn, và nói được vì sao. Lời gợi ý cho bạn xem mẫu của cách lập luận đó.

## Dành cho ai

Game hợp với người mới học dò mìn, vì có lời giải thích đi kèm, và với người đã chơi lâu nhưng không thích thua vì phải đoán.

## Câu hỏi thường gặp

**Khác dò mìn thường ở chỗ nào?** Dò mìn thường đôi khi có hai ô không cách nào phân biệt. Ở đây các bàn đã được chọn để chuyện đó không xảy ra.
`,
            infobox: { 'Chế độ': '1 người', 'Thể loại': 'Dò mìn, suy luận' },
        },
        en: {
            title: 'Explainable Minesweeper',
            summary: 'Explainable Minesweeper can be solved by logic alone, and its hint button explains the reason behind each step.',
            body: `Explainable Minesweeper is minesweeper without guessing. Every board can be solved by reasoning from the numbers. When you are stuck, the hint does not just name a square, it explains why.

## How to play

Each number tells you how many mines are in the squares around it. Use that to open safe squares and leave the mines alone. The Hint button is at the top of the screen, and its explanation appears at the bottom.

## Tips for new players

- **Start at corners and edges.** Numbers there touch fewer squares, so they are easier to work out.
- **Compare two numbers side by side.** The squares they share often show which one is safe.
- **Think first, then ask for a hint.** Compare your reasoning with the explanation.
- **Do not guess.** If it feels like a guess, there is a clue you have not seen yet.

## What you can learn

You practise step-by-step reasoning: going from what you know to what must be true, and saying why. The hints show you what such an argument looks like.

## Who is it for?

Beginners, because every hint comes with a reason, and long-time players who dislike losing to a forced guess.

## Common questions

**How is it different from regular minesweeper?** Regular boards sometimes leave two squares nobody can tell apart. The boards here are chosen so that does not happen.
`,
            infobox: { Modes: '1 player', Genre: 'Minesweeper, logic' },
        },
    },
    gameIds: ['explainable-minesweeper'],
    related: ['games/g9k-minesweeper'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
