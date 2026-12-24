import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'checkers-legend',
    text: {
        vi: {
            title: 'Checkers Legend',
            summary: 'Checkers Legend là game cờ đam đấu với máy: đi chéo, nhảy qua quân đối thủ để ăn và ăn hết quân thì thắng.',
            body: `Checkers Legend là game cờ đam chơi với máy. Hai bên đi quân theo đường chéo trên các ô sẫm màu. Bạn ăn quân bằng cách nhảy qua nó, và thắng khi đối thủ hết quân.

## Cách chơi theo nhà phát hành

Chọn một quân, rồi chọn ô chéo muốn đi tới; bấm chuột hay chạm đều được. Khi có quân đối thủ ở ô chéo kề bên và ô phía sau nó còn trống, bạn nhảy qua để ăn.

## Dành cho ai

Game hợp với người mới làm quen với cờ, vì luật ít hơn cờ vua. Người đã biết chơi có một đối thủ máy lúc nào cũng sẵn sàng.

## Câu hỏi thường gặp

**Chơi hai người được không?** Trang của nhà phát hành chỉ nói về đấu với máy.
`,
            infobox: { 'Chế độ': '1 người đấu với máy', 'Thể loại': 'Cờ đam' },
        },
        en: {
            title: 'Checkers Legend',
            summary: 'Checkers Legend is checkers against the computer: move diagonally, jump over pieces to capture them, and take them all to win.',
            body: `Checkers Legend is a game of checkers against the computer. Both sides move diagonally on the dark squares. You capture a piece by jumping over it, and win when your opponent has none left.

## How to play, according to the publisher

Choose a piece, then choose the diagonal square to move to, by click or tap. When an opposing piece is next to yours on a diagonal and the square behind it is empty, you can jump over it.

## Who is it for?

People who are new to board games, since the rules are shorter than those of chess. Experienced players get an opponent who is always ready.

## Common questions

**Can two people play?** The publisher only describes games against the computer.
`,
            infobox: { Modes: '1 player against the computer', Genre: 'Checkers' },
        },
    },
    gameIds: ['checkers-legend'],
    related: ['games/chess-master-3d', 'games/g9k-gomoku', 'games/g9k-mandarin-square-capturing'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
