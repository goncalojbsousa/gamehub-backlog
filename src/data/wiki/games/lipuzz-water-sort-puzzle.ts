import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'lipuzz-water-sort-puzzle',
    text: {
        vi: {
            title: 'Lipuzz - Water Sort Puzzle',
            summary: 'Lipuzz là game xếp nước theo màu: rót qua lại giữa các ống cho tới khi mỗi ống chỉ còn một màu.',
            body: `Lipuzz là game giải đố xếp nước màu. Mỗi ống đang chứa vài lớp nước khác màu. Bạn rót qua lại giữa các ống cho tới khi mỗi ống chỉ còn một màu.

## Cách chơi

Chọn một ống, rồi chọn ống thứ hai để rót sang. Bạn chỉ rót được vào ống trống, hoặc vào ống có lớp trên cùng đúng màu đó. Khi bị kẹt, một ống thêm sẽ giúp bạn có chỗ xoay.

## Mẹo cho người mới

- **Giữ một ống trống càng lâu càng tốt.** Đó là chỗ để bạn xoay xở.
- **Nhìn xuống lớp dưới trước khi rót.** Rót lớp trên ra để làm gì, màu nào sẽ lộ ra?
- **Gom một màu cho xong hẳn.** Ống đã đủ một màu thì không cần đụng tới nữa.
- **Đếm số lớp của từng màu.** Bạn sẽ biết một ống trống có đủ chứa hết màu đó không.

## Dành cho ai

Game hợp với người thích suy nghĩ chậm rãi, không bị ép tay nhanh. Người khó phân biệt màu có thể bật mục Hỗ trợ màu dưới khung game của Game9K.
`,
            infobox: { 'Chế độ': '1 người', 'Thể loại': 'Xếp màu' },
        },
        en: {
            title: 'Lipuzz - Water Sort Puzzle',
            summary: 'Lipuzz is a colour-sorting puzzle: pour between tubes until each one holds a single colour.',
            body: `Lipuzz is a puzzle about sorting coloured water. Each tube starts with several layers of different colours. You pour back and forth until every tube holds just one.

## How to play

Choose a tube, then choose a second one to pour into. You can only pour into an empty tube, or onto a top layer of the same colour. If you get stuck, an extra tube gives you room to move.

## Tips for new players

- **Keep one tube empty for as long as you can.** It is your room to move.
- **Look at the layers below before pouring.** Ask which colour the pour will uncover.
- **Finish one colour completely.** A tube with a single colour never needs touching again.
- **Count the layers of each colour.** You will know whether one empty tube can take them all.

## Who is it for?

Players who like slow, calm thinking with no need for quick hands. If some colours look alike to you, try the colour support option under the game on Game9K.
`,
            infobox: { Modes: '1 player', Genre: 'Colour sorting' },
        },
    },
    gameIds: ['lipuzz-water-sort-puzzle'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
