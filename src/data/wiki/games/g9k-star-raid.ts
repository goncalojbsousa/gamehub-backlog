import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-star-raid',
    text: {
        vi: {
            title: 'Bắn sao trong vòng tròn',
            summary: 'Bắn sao trong vòng tròn là game lái phi thuyền: né và bắn tan các hình khối bay tới từ mọi phía, nhặt vật phẩm và lên cấp.',
            body: `Bắn sao trong vòng tròn là game lái phi thuyền trong một đấu trường tròn. Những ngôi sao và hình khối phát sáng bay vào từ mọi phía, bạn vừa lượn vừa bắn cho chúng tan ra. Càng trụ lâu, hình khối càng đông và càng lạ.

## Cách chơi

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Bay | W A S D hoặc phím mũi tên | Kéo ngón tay ở nửa trái màn hình |
| Ngắm | Đưa chuột | Tàu tự ngắm vật gần nhất; muốn tự ngắm thì giữ ngón tay ở nửa phải |
| Bắn | Giữ chuột, hoặc bấm F để bắn liên tục | Tàu tự bắn |
| Tạm dừng | P hoặc Esc | Rời khỏi trang là game tự dừng |

Mỗi hình khối bị bắn tan cho bạn điểm, loại khó hơn thì nhiều điểm hơn. Bắn đủ số lượng thì lên cấp. Thanh "Máu" giảm khi tàu chạm vào hình khối, về 0 là hết lượt.

## Mẹo cho người mới

- **Chạm phải thì bay ra ngay.** Máu giảm dần suốt lúc còn chạm, chừng hai giây là hết. Bị hai vật chạm cùng lúc thì mất nhanh gấp đôi.
- **Gom nhiều vật phẩm khác nhau.** Mỗi món có tác dụng khoảng 5 giây và dùng chung được: "Ba tia" cộng "Đạn xuyên" dọn được cả đám đông.
- **Món trùng thì khoan nhặt.** Nhặt thêm một món đang dùng chỉ đếm lại 5 giây, không cộng dồn. Nhưng đừng chờ lâu, vật phẩm trôi ra khỏi vòng là mất.
- **Nhìn bản đồ tròn ở góc trên bên phải.** Mỗi chấm là một hình khối, kể cả những cái chưa hiện trên màn hình. Hãy bay về phía ít chấm.

## Dành cho ai

Game hợp với người thích phản xạ nhanh và màn hình rực rỡ. Hình khối vỡ ra thành ánh sáng, không có nhân vật nào bị thương. Bạn nhỏ chơi trên điện thoại sẽ dễ hơn vì tàu tự ngắm và tự bắn.

## Câu hỏi thường gặp

**Dấu cộng trắng để làm gì?** Đó là "Hồi máu". Nó chỉ xuất hiện khi máu của bạn đã xuống dưới 90%.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': 'Tới khi hết máu', 'Điểm': 'Tổng điểm các hình khối bắn tan' },
        },
        en: {
            title: 'Circle Star Shooter',
            summary: 'Circle Star Shooter is a spaceship game: dodge and blast glowing shapes that come from every side, grab power-ups and level up.',
            body: `Circle Star Shooter is a spaceship game set in a round arena. Glowing stars and shapes drift in from every side, and you weave between them while blasting them apart. The longer you last, the more shapes there are and the stranger they get.

## How to play

| What to do | Computer | Phone |
| --- | --- | --- |
| Fly | W A S D or arrow keys | Drag on the left half of the screen |
| Aim | Move the mouse | The ship aims at the nearest shape; hold the right half to aim yourself |
| Shoot | Hold the mouse button, or press F for non-stop fire | The ship shoots by itself |
| Pause | P or Esc | The game pauses when you leave the page |

Every shape you break gives points, and tougher ones give more. Break enough of them and you go up a level. The "Health" bar drops while a shape is touching your ship, and at zero the round ends.

## Tips for new players

- **If something touches you, fly clear at once.** Health drains for as long as you are in contact and lasts about two seconds. Two shapes at once drain it twice as fast.
- **Combine different power-ups.** Each lasts about 5 seconds and they work together: Triple shot plus Pierce clears a whole crowd.
- **Leave a duplicate for a moment.** Picking up one you already have only restarts its 5 seconds; it does not add up. Do not wait too long though, because power-ups drift out of the ring.
- **Check the round map in the top right corner.** Each dot is a shape, even the ones not on screen yet. Head for the side with fewer dots.

## Who is it for?

People who enjoy quick reactions and bright colours. Shapes burst into light and no character gets hurt. Younger players may find it easier on a phone, where the ship aims and shoots by itself.

## Common questions

**What is the white plus sign?** It is Heal. It only turns up once your health has dropped below 90%.
`,
            infobox: { Modes: '1 player', 'One round': 'Until your health runs out', Score: 'Total value of the shapes you break' },
        },
    },
    gameIds: ['g9k-ban-sao'],
    newsSlugs: ['star-raid-guide'],
    related: ['games/g9k-orbit-launch', 'games/g9k-tower-stack'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
