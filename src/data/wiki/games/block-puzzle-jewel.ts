import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'block-puzzle-jewel',
    text: {
        vi: {
            title: 'Block Puzzle Jewel',
            summary: 'Block Puzzle Jewel là game xếp khối đá quý lên lưới: lấp đầy hàng để xoá, không giới hạn thời gian.',
            body: `Block Puzzle Jewel là game xếp khối trên một lưới ô vuông. Bạn đặt các khối đá quý vào chỗ trống sao cho đầy cả một hàng, hàng đầy sẽ biến mất. Không có đồng hồ, nên bạn cứ thong thả nghĩ. Hết chỗ đặt là hết lượt.

## Cách chơi

Kéo khối bằng chuột hoặc ngón tay rồi thả vào lưới. Khối không xoay được, nên bạn phải tìm chỗ hợp với hình đang có.

## Mẹo cho người mới

- **Chừa một khoảng trống lớn.** Khối to có thể tới bất cứ lúc nào.
- **Nhắm xoá nhiều hàng một lượt.** Vừa nhiều điểm hơn, vừa trống được nhiều chỗ hơn.
- **Tránh để lại lỗ một ô.** Rất ít khối lấp được chỗ đó.
- **Xem các khối sắp tới.** Thứ tự đặt nhiều khi quan trọng hơn chỗ đặt.

## Dành cho ai

Game hợp với người thích sắp xếp và muốn chơi không bị giục. Có thể dừng giữa chừng để nghĩ bao lâu cũng được.
`,
            infobox: { 'Chế độ': '1 người', 'Thời gian': 'Không giới hạn' },
        },
        en: {
            title: 'Block Puzzle Jewel',
            summary: 'Block Puzzle Jewel is about fitting jewel blocks on a grid: fill a line to clear it, with no time limit.',
            body: `Block Puzzle Jewel is a block-fitting game on a square grid. You place jewel blocks into empty spaces to fill a whole line, and full lines disappear. There is no clock, so take your time. The game ends when nothing fits any more.

## How to play

Drag a block with the mouse or a finger and drop it on the grid. Blocks cannot be rotated, so you have to find a space for the shape you have.

## Tips for new players

- **Keep one large space open.** A big block can arrive at any time.
- **Try to clear several lines at once.** You score more and free more room.
- **Avoid single-square holes.** Very few blocks can fill them.
- **Check the blocks that come next.** The order you place them often matters more than the spot.

## Who is it for?

Players who enjoy arranging things and do not want to be rushed. You can stop and think for as long as you like.
`,
            infobox: { Modes: '1 player', Time: 'No limit' },
        },
    },
    gameIds: ['block-puzzle-jewel'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
