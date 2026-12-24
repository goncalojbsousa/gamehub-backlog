import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-snow-plow',
    text: {
        vi: {
            title: 'Xe ủi tuyết',
            summary: 'Xe ủi tuyết là game lái xe 3D: dọn càng nhiều tuyết càng tốt trong 3 phút, ném bóng tuyết hạ trùm và nâng cấp máy ủi.',
            body: `Xe ủi tuyết là game lái xe 3D trên một hành tinh nhỏ phủ kín tuyết. Bạn có 3 phút để dọn càng nhiều tuyết càng tốt. Sau xe có một quả bóng tuyết lớn dần theo đường bạn đi, và bạn ném nó để hạ trùm.

## Cách chơi

Trước khi vào lượt, bạn chọn một trong bốn phi công. Mỗi bạn có một chiêu riêng; chiêu của Chip là xoáy lửa sưởi làm tan tuyết chung quanh.

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Lái xe | W A S D hoặc phím mũi tên | Kéo cần điều khiển |
| Ném bóng tuyết | Phím cách | Chạm vào màn hình |
| Dùng chiêu riêng | E | Nút chiêu |
| Nâng lưỡi ủi, nâng tốc độ | 1 và 2 | Hai nút nâng cấp |
| Sang màn mới | N | Nút "Màn tiếp" |

Dọn tuyết cho bạn sao ✦ để nâng cấp. Khi dọn đủ 90% tuyết và hạ hết trùm, bạn được sang một hành tinh mới, đầy tuyết trở lại.

## Mẹo cho người mới

- **Nâng lưỡi ủi trước, tốc độ sau.** Lưỡi rộng dọn được nhiều hơn trên cùng một quãng đường.
- **Vừa lái vừa ném.** Cú ném làm tan cả một vùng tuyết, và vùng đó cũng tính cho bạn.
- **Hạ trùm sớm.** Nếu tuyết đã sạch mà trùm còn đứng đó, bạn hết việc để làm trong khi đồng hồ vẫn chạy.
- **Nhìn vòng sáng dưới chân trùm.** Đó là lời báo trùm sắp đánh: ném ngay để phản đòn, hoặc lái ra xa.

## Dành cho ai

Game hợp với người thích lái xe và thích nhìn mọi thứ sạch dần. Bạn nhỏ có thể chỉ dọn tuyết, không cần đánh trùm. Một lượt vừa đủ cho giờ giải lao.

## Câu hỏi thường gặp

**Bị trùm húc trúng có mất điểm không?** Không. Bóng tuyết nhỏ lại, còn số tuyết đã dọn vẫn giữ nguyên.

**Chơi cùng bạn bè được không?** Được, tối đa 4 người qua mạng. Chế độ này chỉ dành cho người lớn đã đăng nhập và khai năm sinh.
`,
            infobox: { 'Chế độ': '1 người, hoặc 2–4 người qua mạng', 'Một lượt': '3 phút', 'Điểm': 'Lượng tuyết dọn được' },
        },
        en: {
            title: 'Snow Plow',
            summary: 'Snow Plow is a 3D driving game: clear as much snow as you can in 3 minutes, throw snowballs at bosses and upgrade your plow.',
            body: `Snow Plow is a 3D driving game set on a small planet buried in snow. You have 3 minutes to clear as much of it as you can. A snowball rolls along behind you, growing as you drive, and you throw it to take down bosses.

## How to play

First pick one of four pilots. Each has a special move; Chip's is a warm fire swirl that melts the snow all around.

| What to do | Computer | Phone |
| --- | --- | --- |
| Drive | W A S D or arrow keys | Drag the joystick |
| Throw the snowball | Space | Tap the screen |
| Use the special move | E | Special move button |
| Upgrade blade, upgrade speed | 1 and 2 | The two upgrade buttons |
| Go to the next stage | N | "Next stage" button |

Clearing snow earns stars ✦ for upgrades. Once 90% of the snow is gone and every boss is down, you can move on to a new planet with fresh snow.

## Tips for new players

- **Upgrade the blade before the speed.** A wider blade clears more over the same distance.
- **Throw while you drive.** Each throw melts a whole patch of snow, and that patch counts for you.
- **Beat the boss early.** If the snow is gone and the boss is still standing, you have nothing left to clear while the clock runs.
- **Watch the glowing ring under the boss.** It means an attack is coming: throw right away to counter, or drive clear.

## Who is it for?

Anyone who likes driving and enjoys seeing a messy place turn tidy. Younger players can simply clear snow and leave the bosses alone. One round fits neatly into a short break.

## Common questions

**Do I lose points when a boss hits me?** No. Your snowball shrinks, but the snow you have cleared still counts.

**Can I play with friends?** Yes, up to 4 players online. This mode is only for adults who are signed in and have given their year of birth.
`,
            infobox: { Modes: '1 player, or 2–4 players online', 'One round': '3 minutes', Score: 'Amount of snow cleared' },
        },
    },
    gameIds: ['g9k-xe-ui-tuyet'],
    newsSlugs: ['snow-plow-guide'],
    related: ['world/chip', 'games/g9k-snow-duel', 'games/g9k-snow-maze'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
