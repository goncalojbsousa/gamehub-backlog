import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-organ-tank',
    text: {
        vi: {
            title: 'Chip Và Xe Tăng Tí Hon',
            summary: 'Chip Và Xe Tăng Tí Hon là game bắn xe tăng: bắn vi khuẩn, dựng khiên chặn đường và nhờ từng cơ quan tự vệ theo cách có thật.',
            body: `Chip Và Xe Tăng Tí Hon là game bắn xe tăng nhìn từ trên xuống. Chip lái một chiếc xe tưởng tượng trong mê cung của sáu cơ quan. Mầm bệnh vào từ phía trên và tìm đường tới cơ quan ở phía dưới, còn bạn chặn chúng lại.

## Cách chơi

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Lái xe | W A S D hoặc phím mũi tên | Kéo cần tròn |
| Bắn | Giữ phím cách | Giữ nút ngôi sao |
| Dựng khiên ở ô phía trước | E | Nút khiên |
| Cho cơ quan tự vệ | Q | Nút tự vệ khi đã sáng |

Mỗi nơi có ba đợt nhỏ rồi tới đàn lớn. Cơ quan có 5 tim: một con lọt vào thì mất 1 tim, đàn lớn lọt vào thì mất 2. Hết tim là hết lượt. Xe của Chip không hỏng, chỉ bị kẹt khoảng một giây khi chạm mầm bệnh hay bong bóng dính.

Bắn tan 14 con thì nút tự vệ sáng. Mỗi cơ quan có cách riêng, chẳng hạn phổi quét mọi con ngược về cửa vào.

## Mẹo cho người mới

- **Đặt khiên ngay trên đường chúng đi.** Một con phải đứng gặm khoảng 3 giây mới xong tấm khiên. Trong lúc đó bạn lo con khác.
- **Đừng tiếc khiên.** Bạn giữ được tối đa 3 tấm, dùng rồi thì cứ 6 giây hồi một tấm.
- **Bấm tự vệ khi đông.** Nút đã sáng thì không đếm thêm, và sang cơ quan mới sẽ đếm lại từ đầu.
- **Ở dạ dày, tự tay bắn H. pylori.** Axit làm yếu những con khác nhưng không làm gì được nó.
- **Giữ khoảng cách.** Để mầm bệnh chạm vào xe thì bạn bị kẹt và mất chuỗi điểm.

## Học được gì

Xe tăng là tưởng tượng, còn sáu cách tự vệ dựa trên điều có thật. Trong đường thở, lông mao quét lớp nhầy dính bụi và vi khuẩn ra khỏi phổi. Dịch dạ dày rất chua, pH khoảng 1,5 đến 3,5, nên phần lớn vi khuẩn nuốt vào không qua nổi. Game vẽ các cách này rất đơn giản và không theo tỉ lệ.

## Dành cho ai

Game hợp với người thích lái xe, canh đường và tính trước vài bước. Hai người chơi chung một máy được, cùng đội hoặc đấu nhau.

## Câu hỏi thường gặp

**Dừng giữa chừng có mất điểm không?** Không. Bấm tạm dừng rồi chọn "Dừng ở đây và ghi điểm".
`,
            infobox: { 'Chế độ': '1 người, hoặc 2 người chung một máy', 'Số màn': '6 cơ quan', 'Điểm': 'Mầm bệnh bắn tan và số tim còn lại' },
        },
        en: {
            title: 'Chip and the Tiny Tank',
            summary: 'Chip and the Tiny Tank is a top-down tank game: pop germs, block their path with shields and call on each organ’s own real defence.',
            body: `Chip and the Tiny Tank is a tank game seen from above. Chip drives a make-believe tank through the mazes of six organs. Germs come in at the top and look for a way to the organ at the bottom, and you stop them.

## How to play

| What to do | Computer | Phone |
| --- | --- | --- |
| Drive | W A S D or arrow keys | Drag the round stick |
| Shoot | Hold Space | Hold the star button |
| Set a shield on the tile ahead | E | Shield button |
| Let the organ defend itself | Q | Defence button, once it glows |

Each place sends three small waves and then a big crowd. The organ has 5 hearts: a germ that gets in costs 1, the crowd costs 2. With no hearts left, the round ends. Chip's tank never breaks. It only gets stuck for about a second when it touches a germ or a sticky bubble.

Pop 14 germs and the defence button lights up. Every organ has its own way; the lungs, for example, sweep everything back to the entrance.

## Tips for new players

- **Put a shield right in their path.** One germ needs about 3 seconds to chew through it. Meanwhile you can deal with another.
- **Spend your shields.** You can carry 3 at most, and a used one comes back every 6 seconds.
- **Press the defence button when it is crowded.** Once lit it stops counting, and it starts from zero at the next organ.
- **In the stomach, shoot H. pylori yourself.** Acid weakens the others but does nothing to this one.
- **Keep your distance.** If a germ touches the tank you get stuck and lose your chain.

## What you can learn

The tank is imaginary, but the six defences are based on real ones. In the airways, tiny cilia sweep mucus, with the dust and germs stuck to it, out of the lungs. Stomach juice is very acidic, about pH 1.5 to 3.5, so most germs we swallow do not get past it. The game shows all this in a very simple way, and not to scale.

## Who is it for?

Anyone who enjoys driving, guarding routes and thinking a few steps ahead. Two people can share one device, as a team or against each other.

## Common questions

**Do I lose my points if I stop halfway?** No. Pause and choose "Stop here and keep the score".
`,
            infobox: { Modes: '1 player, or 2 players on one device', Stages: '6 organs', Score: 'Germs popped and hearts left' },
        },
    },
    gameIds: ['g9k-organ-tank'],
    newsSlugs: ['organ-tank-guide'],
    related: ['games/g9k-immune-team'],
    sources: [
        { title: 'OpenStax Microbiology, 24.1 Anatomy and Normal Microbiota of the Digestive System', url: 'https://openstax.org/books/microbiology/pages/24-1-anatomy-and-normal-microbiota-of-the-digestive-system', accessed: '2026-12-22' },
        { title: 'Tilley et al. (2015), Cilia Dysfunction in Lung Disease. Annual Review of Physiology', url: 'https://annualreviews.org/content/journals/10.1146/annurev-physiol-021014-071931', accessed: '2026-12-22' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
