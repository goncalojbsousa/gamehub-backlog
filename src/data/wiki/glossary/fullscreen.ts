import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'fullscreen',
    text: {
        vi: {
            title: 'Toàn màn hình',
            summary: 'Toàn màn hình là chế độ cho game chiếm hết màn hình, ẩn các thanh và nút xung quanh.',
            body: `Hình to hơn, nút dễ bấm hơn và ít bấm nhầm ra ngoài. Trên máy tính, khi chưa bấm vào game, bạn nhấn phím F ở trang chơi để bật. Muốn thoát thì nhấn phím Esc; trên điện thoại thì dùng nút thoát hoặc cử chỉ quay lại.

## Ví dụ

Chơi cờ vua trên điện thoại thấy quân nhỏ quá, bạn bấm “Toàn màn hình” và bàn cờ rộng ra ngay.
`,
            infobox: { 'Cách gọi khác': 'chế độ toàn màn hình' },
        },
        en: {
            title: 'Fullscreen',
            summary: 'Fullscreen lets a game fill the whole screen and hides the bars and buttons around it.',
            body: `The picture is bigger, buttons are easier to press and you are less likely to tap outside by mistake. On a computer, before you click into the game, press F on the play page to turn it on. To leave, press Esc; on a phone, use the exit button or the back gesture.

## Example

The chess pieces look tiny on your phone, so you press “Fullscreen” and the board grows at once.
`,
            infobox: { 'Also called': 'full screen' },
        },
    },
    gameIds: ['g9k-co-vua-thang-dau'],
    related: ['glossary/browser-game'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
