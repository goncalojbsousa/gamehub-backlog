import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'road-designer',
    text: {
        vi: {
            title: 'Road Designer',
            summary: 'Road Designer là game làm đường: tự vẽ mạng lưới đường rồi xem xe cộ chạy trên con đường bạn thiết kế.',
            body: `Road Designer là game cho bạn làm người thiết kế đường sá. Bạn đặt đường, nối các ngã rẽ, rồi xem xe chạy trên mạng lưới đó. Chỗ nào kẹt xe thì sửa lại cho thông.

## Cách chơi

| Phím | Việc |
| --- | --- |
| W A S D | Di chuyển góc nhìn |
| Mũi tên hoặc con lăn chuột | Phóng to, thu nhỏ |
| G | Bật bám lưới để đặt đường thẳng hàng |

Bấm biểu tượng vô lăng để tự lái một chiếc xe trên con đường của bạn.

## Mẹo cho người mới

- **Bật bám lưới từ đầu.** Đường thẳng hàng thì dễ nối hơn.
- **Làm nhỏ trước, xem xe chạy rồi mở rộng.** Lỗi ở mạng lưới nhỏ dễ tìm hơn nhiều.
- **Thử hai cách nối cho cùng một ngã rẽ.** Nhìn xe chạy là biết cách nào thông hơn.
- **Tự lái một vòng.** Ngồi trong xe, bạn thấy ngay khúc cua nào quá gắt.

## Dành cho ai

Game hợp với người thích xây dựng, thích tự do sắp đặt và không cần thắng thua. Người lớn hay ngồi trong cảnh kẹt xe có thể thử xem làm đường khó tới đâu.
`,
            infobox: { 'Chế độ': '1 người', 'Thể loại': 'Xây dựng tự do' },
        },
        en: {
            title: 'Road Designer',
            summary: 'Road Designer is a road-building game: lay out your own network and watch the traffic drive on it.',
            body: `Road Designer puts you in charge of the roads. You lay roads, connect junctions, then watch cars use the network you made. Where traffic jams up, you change the layout until it flows.

## How to play

| Key | What it does |
| --- | --- |
| W A S D | Move the view |
| Arrow keys or mouse wheel | Zoom |
| G | Snap to grid, for neat lines |

Press the steering wheel icon to drive a car on your own roads.

## Tips for new players

- **Turn on the grid from the start.** Lined-up roads are easier to connect.
- **Build small, watch, then expand.** Mistakes are far easier to find in a small network.
- **Try two versions of the same junction.** The traffic will show you which one flows better.
- **Take a drive yourself.** From inside a car you notice at once which bend is too sharp.

## Who is it for?

Players who like building freely without winning or losing. Adults who spend time in traffic can find out how hard road planning is.
`,
            infobox: { Modes: '1 player', Genre: 'Free building' },
        },
    },
    gameIds: ['road-designer'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
