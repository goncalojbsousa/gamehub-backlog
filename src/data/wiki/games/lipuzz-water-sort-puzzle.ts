import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'lipuzz-water-sort-puzzle',
    text: {
        vi: {
            title: 'Lipuzz - Water Sort Puzzle',
            summary: 'Lipuzz là game xếp nước theo màu: rót qua lại giữa các ống cho tới khi mỗi ống chỉ còn một màu.',
            body: `Lipuzz là game giải đố xếp nước màu. Mỗi ống đang chứa vài lớp nước khác màu. Bạn rót qua lại giữa các ống cho tới khi mỗi ống chỉ còn một màu.

## Cách chơi theo nhà phát hành

Chọn một ống, rồi chọn ống thứ hai để rót sang. Bạn chỉ rót được vào ống trống, hoặc vào ống có lớp trên cùng đúng màu đó. Khi bị kẹt, một ống thêm sẽ giúp bạn có chỗ xoay.

## Dành cho ai

Game hợp với người thích suy nghĩ chậm rãi, không bị ép tay nhanh. Người khó phân biệt màu có thể bật mục "Hỗ trợ màu" dưới khung game trên Game9K.
`,
            infobox: { 'Chế độ': '1 người', 'Thể loại': 'Xếp màu' },
        },
        en: {
            title: 'Lipuzz - Water Sort Puzzle',
            summary: 'Lipuzz is a colour-sorting puzzle: pour between tubes until each one holds a single colour.',
            body: `Lipuzz is a puzzle about sorting coloured water. Each tube starts with several layers of different colours. You pour back and forth until every tube holds just one.

## How to play, according to the publisher

Choose a tube, then choose a second one to pour into. You can only pour into an empty tube, or onto a top layer of the same colour. If you get stuck, an extra tube gives you room to move.

## Who is it for?

Players who like slow, calm thinking with no need for quick hands. If some colours look alike to you, try the colour support option under the game on Game9K.
`,
            infobox: { Modes: '1 player', Genre: 'Colour sorting' },
        },
    },
    gameIds: ['lipuzz-water-sort-puzzle'],
    related: ['games/block-puzzle-jewel', 'games/g9k-chip-taxi-puzzle', 'games/g9k-forest-reveal'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
