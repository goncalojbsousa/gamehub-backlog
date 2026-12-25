import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'block-puzzle-jewel',
    text: {
        vi: {
            title: 'Block Puzzle Jewel',
            summary: 'Block Puzzle Jewel là game xếp khối đá quý lên lưới: lấp đầy hàng để xoá, không giới hạn thời gian.',
            body: `Block Puzzle Jewel là game xếp khối trên một lưới ô vuông. Bạn đặt các khối đá quý vào chỗ trống sao cho đầy cả một hàng, hàng đầy sẽ biến mất. Không có đồng hồ, nên bạn cứ thong thả nghĩ. Hết chỗ đặt là hết lượt.

## Cách chơi theo nhà phát hành

Kéo khối bằng chuột hoặc ngón tay rồi thả vào lưới. Khối không xoay được, nên bạn phải tìm chỗ hợp với hình đang có.

- **Nhắm xoá nhiều hàng một lượt.** Vừa nhiều điểm hơn, vừa trống được nhiều chỗ hơn.

## Dành cho ai

Game hợp với người thích sắp xếp và muốn chơi không bị giục. Có thể dừng giữa chừng để nghĩ bao lâu cũng được.
`,
            infobox: { 'Chế độ': '1 người', 'Thời gian': 'Không giới hạn' },
        },
        en: {
            title: 'Block Puzzle Jewel',
            summary: 'Block Puzzle Jewel is about fitting jewel blocks on a grid: fill a line to clear it, with no time limit.',
            body: `Block Puzzle Jewel is a block-fitting game on a square grid. You place jewel blocks into empty spaces to fill a whole line, and full lines disappear. There is no clock, so take your time. The game ends when nothing fits any more.

## How to play, according to the publisher

Drag a block with the mouse or a finger and drop it on the grid. Blocks cannot be rotated, so you have to find a space for the shape you have.

- **Try to clear several lines at once.** You score more and free more room.

## Who is it for?

Players who enjoy arranging things and do not want to be rushed. You can stop and think for as long as you like.
`,
            infobox: { Modes: '1 player', Time: 'No limit' },
        },
    },
    gameIds: ['block-puzzle-jewel'],
    related: ['games/lipuzz-water-sort-puzzle', 'games/g9k-2048', 'games/g9k-chip-taxi-puzzle'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
