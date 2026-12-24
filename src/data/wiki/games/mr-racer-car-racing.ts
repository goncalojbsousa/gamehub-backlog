import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'mr-racer-car-racing',
    text: {
        vi: {
            title: 'MR RACER - Car Racing',
            summary: 'MR RACER là game đua xe 3D: tăng tốc, né xe khác trên đường và kiếm tiền trong game để nâng cấp xe.',
            body: `MR RACER là game đua xe 3D trên những con đường có nhiều xe qua lại. Bạn giữ tốc độ, luồn qua dòng xe và tránh va chạm. Tiền kiếm được trong game dùng để nâng cấp xe hoặc đổi xe trong ga-ra.

## Cách chơi

| Phím | Việc |
| --- | --- |
| W hoặc mũi tên lên | Tăng tốc |
| S hoặc mũi tên xuống | Phanh |
| A, D hoặc mũi tên trái, phải | Lái |
| H | Bấm còi |
| C | Đổi góc nhìn |

Chọn mục trong bảng chọn bằng chuột. Xe tự chạy tới, bạn lo phần tốc độ và hướng lái. Va vào xe khác hay vật cản là hết lượt.

## Mẹo cho người mới

- **Thử mọi góc nhìn.** Bấm C để tìm góc giúp bạn thấy xe phía trước sớm nhất.
- **Nhả ga khi đường đông.** Chậm một nhịp vẫn hơn hết lượt vì va chạm.
- **Nhìn xa hơn chiếc xe ngay trước mặt.** Bạn cần biết làn nào trống ở quãng tiếp theo.
- **Nâng cấp trước khi đổi xe.** Xem số tiền đang có đủ cho việc nào giúp bạn qua chặng này.

## Dành cho ai

Game hợp với người thích tốc độ và thích chăm chút xe. Có thể chơi đua có mục tiêu, hoặc chỉ lái tự do cho thư giãn.

## Câu hỏi thường gặp

**Có những kiểu chơi nào?** Thử thách, đua sự nghiệp, chạy không điểm cuối, lái tự do, rượt đuổi và đua với đồng hồ.

**Trượt một chặng có phải làm lại từ đầu không?** Không. Bạn chơi lại được chặng đó.
`,
            infobox: { 'Chế độ': '1 người, 6 kiểu chơi', 'Thể loại': 'Đua xe 3D' },
        },
        en: {
            title: 'MR RACER - Car Racing',
            summary: 'MR RACER is a 3D racing game: speed up, weave through traffic and earn in-game cash to upgrade your car.',
            body: `MR RACER is a 3D racing game on roads full of traffic. You keep your speed up, slip between other cars and avoid crashing. Cash earned in the game pays for upgrades or a different car in the garage.

## How to play

| Key | What it does |
| --- | --- |
| W or up arrow | Accelerate |
| S or down arrow | Brake |
| A, D or left, right arrows | Steer |
| H | Horn |
| C | Change camera |

Use the mouse in the menus. The car rolls forward by itself, so you look after speed and steering. Hitting another car or an obstacle ends the run.

## Tips for new players

- **Try every camera.** Press C to find the view that shows traffic earliest.
- **Ease off when the road is busy.** Losing a second beats losing the run.
- **Look past the car in front.** You need to know which lane is free further ahead.
- **Compare upgrades with a new car.** Spend on whichever gets you through the current event.

## Who is it for?

Players who love speed and enjoy looking after a car. Race for a goal, or just drive freely to relax.

## Common questions

**What are the modes?** Challenge, Career Race, Endless, Free Ride, Chase and Time Trial.

**If I fail an event, do I start over?** No. You can try that event again.
`,
            infobox: { Modes: '1 player, 6 ways to play', Genre: '3D racing' },
        },
    },
    gameIds: ['mr-racer-car-racing'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
