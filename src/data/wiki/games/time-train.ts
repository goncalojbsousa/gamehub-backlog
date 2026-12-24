import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'time-train',
    text: {
        vi: {
            title: 'Đoàn Tàu Thời Gian',
            summary: 'Game xếp mốc lịch sử: đặt từng toa tàu vào đúng chỗ trên đường ray, từ chuyện xưa nhất tới chuyện gần đây nhất.',
            body: `Chip lái đoàn tàu chạy về phía hôm nay. Mỗi toa tàu chở một chuyện có thật: một phát minh, một sự kiện của thế giới hay của Việt Nam. Việc của bạn là xếp các toa theo đúng thứ tự thời gian.

## Cách chơi

1. Nhìn toa đang đợi và đoán xem chuyện đó xảy ra khi nào.
2. Kéo toa vào giữa hai toa khác, hoặc chạm dấu **+** ở chỗ bạn chọn. Bên trái là xưa hơn, bên phải là gần đây hơn.
3. Đúng thì biển năm lật ra. Chưa đúng thì toa tự chạy về chỗ của nó và game mách bạn "muộn hơn" hay "sớm hơn".

Không có đồng hồ đếm giờ. Bạn cứ nghĩ thong thả.

## Các chế độ

| Chế độ | Chơi thế nào |
| --- | --- |
| Ba tuyến | Phát minh, Thế giới, Việt Nam. Mỗi tuyến có 6 ga và 18 mốc |
| Chuyến hôm nay | 8 toa giống nhau cho tất cả mọi người |
| Đường dài | Có 3 đèn, lệch một toa thì tắt một đèn |
| Hai người | Thay lượt trên cùng một máy, mỗi bạn 6 toa |

## Mẹo nhỏ

- Tìm một toa bạn chắc chắn biết trước, rồi so các toa khác với nó.
- Nghĩ xem thứ này cần có thứ gì trước nó. Muốn có ảnh hố đen thì phải có kính thiên văn đã.
- Năm trước Công nguyên đếm lùi: năm 221 TCN xảy ra sau năm 776 TCN.
- Có hai chuyện cùng năm 1789: trận Ngọc Hồi – Đống Đa và Cách mạng Pháp. Xếp toa nào trước cũng đúng.
`,
            infobox: { 'Số mốc lịch sử': '54', 'Số người chơi': '1 hoặc 2 người trên một máy', 'Môn học': 'Lịch sử' },
        },
        en: {
            title: 'Time Train',
            summary: 'A history ordering game: put every wagon in its place on the track, from the oldest story to the most recent one.',
            body: `Chip drives a train towards today. Every wagon carries something that really happened: an invention, or an event from world history or the history of Viet Nam. Your job is to put the wagons in order of time.

## How to play

1. Look at the waiting wagon and guess when it happened.
2. Drag it between two others, or tap the **+** where you want it. Left is older, right is more recent.
3. Right? The year sign flips over. Not quite? The wagon rolls to its own place and the game tells you "later" or "earlier".

There is no clock. Take all the time you need.

## Ways to play

| Mode | How it works |
| --- | --- |
| Three lines | Inventions, World and Viet Nam, each with 6 stations and 18 dates |
| Trip of the day | The same 8 wagons for everybody |
| Long haul | 3 lamps, and each misplaced wagon turns one off |
| Two players | Take turns on one device, 6 wagons each |

## Handy tips

- Start from a wagon you are sure about and compare the others with it.
- Ask what had to exist first. No picture of a black hole without a telescope.
- Years BCE count down: 221 BCE came after 776 BCE.
- Two wagons share the year 1789: the battle of Ngoc Hoi – Dong Da and the French Revolution. Either order is right.
`,
            infobox: { 'Dates in the game': '54', Players: '1, or 2 on one device', Subject: 'History' },
        },
    },
    gameIds: ['g9k-time-train'],
    related: ['world/chip'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
