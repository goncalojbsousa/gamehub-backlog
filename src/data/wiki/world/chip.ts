import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'world',
    slug: 'chip',
    text: {
        vi: {
            title: 'Chip',
            summary: 'Chip là chú cáo hoa tiêu, linh vật của Game9K: tò mò, thích hỏi "vì sao?" và hay rủ bạn cùng khám phá.',
            body: `Chip là linh vật của Game9K: một chú cáo lông cam, mõm kem, quàng khăn xanh. Bạn gặp Chip trong nhiều game, trong Hành trình Hệ Mặt Trời và ở chuyên mục Bài Viết từ Chip.

## Chip là ai?

Chip là một chú cáo đỏ của Trái Đất, được nhân hoá để kể chuyện. Chip không có phép thuật. Điều Chip giỏi nhất là tò mò: thấy gì lạ cũng hỏi "vì sao?".

- **Ấm áp:** Chip rủ "mình cùng làm nhé", không thúc ép.
- **Khéo tay:** Chip mê lái xe, từ xe ủi tuyết 9KPlow tới con tàu [9KShip](/wiki/world/9kship).
- **Hay ngủ trưa:** vì thế Chip cũng hay nhắc bạn nghỉ mắt.

## Chip làm gì trên Game9K?

Chip là hoa tiêu, tức là người chỉ đường. Khi bạn chơi xong một ván, Chip gợi ý đúng một bước tiếp theo. Bạn tự bấm thì mới đi tiếp. Lúc bạn đang chơi, Chip im lặng để bạn tập trung.

Chip cũng viết hướng dẫn chơi và kể những chuyện khoa học có thật trong Bài Viết từ Chip.

## Năm trang của Chip

| Trang | Có gì |
| --- | --- |
| Điện thoại | Tin nhắn của Chip, mỗi ngày một chút |
| Nhà | Cho Chip ăn, vuốt ve, đưa Chip đi ngủ |
| Garage | Mũ, kính, khăn cho Chip; bộ phận và màu sơn cho 9KShip |
| Trạm | Nhà chứa tàu có mười món, tự sửa xong khi bạn đạt mốc |
| Họ nhà Cún | Gia đình mười nhân vật của Chip |

Chip không bao giờ đói lả, ốm hay bỏ đi. Bạn nghỉ vài hôm thì Chip chỉ ngủ thôi. Mọi món đồ đều nhận được bằng cách chơi, biết trước cần làm gì, không bán và không may rủi.

## Tên gọi

Tên "Chip" viết không dấu và giống hệt nhau ở mọi ngôn ngữ. "ChipFox" là tên thương hiệu của linh vật.
`,
            infobox: { 'Loài': 'Cáo đỏ', 'Vai trò': 'Hoa tiêu, linh vật của Game9K', 'Phương tiện': '9KShip, 9KCar, 9KPlow', 'Gia đình': 'Họ nhà Cún, 10 nhân vật', 'Ra mắt': 'Tháng 12/2026' },
        },
        en: {
            title: 'Chip',
            summary: 'Chip is the fox navigator and mascot of Game9K: curious, warm and always ready to ask "why?".',
            body: `Chip is the mascot of Game9K: an orange fox with a cream muzzle and a blue scarf. You meet Chip in many games, on the Solar System Journey and in News from Chip.

## Who is Chip?

Chip is a red fox from Earth who walks, talks and tells stories. There is no magic involved. What Chip does best is wonder: anything unusual gets a "why?".

- **Warm:** Chip says "let's try it together" and never pushes.
- **Good with machines:** Chip loves driving, from the 9KPlow in the snow to the [9KShip](/wiki/world/9kship).
- **Fond of naps:** which is why Chip also reminds you to rest your eyes.

## What does Chip do on Game9K?

Chip is a navigator, the one who points the way. When you finish a round, Chip suggests exactly one next step, and nothing happens until you tap it. While you are playing, Chip stays quiet so you can focus.

Chip also writes game guides and tells true science stories in News from Chip.

## Chip's five pages

| Page | What is there |
| --- | --- |
| Phone | Messages from Chip, a little each day |
| Home | Feed Chip, stroke Chip, tuck Chip in |
| Garage | Hats, goggles and scarves for Chip; parts and paint for the 9KShip |
| Station | A hangar with ten things that mend themselves as you reach milestones |
| The Cún family | Chip's family of ten |

Chip never starves, falls ill or runs away. If you are gone for a few days, Chip simply sleeps. Every item is earned by playing, you always know what it takes, and nothing is sold or left to chance.

## The name

"Chip" is written the same way in every language. "ChipFox" is the brand name of the mascot.
`,
            infobox: { Species: 'Red fox', Role: 'Navigator and mascot of Game9K', Rides: '9KShip, 9KCar, 9KPlow', Family: 'The Cún family, 10 characters', Introduced: 'December 2026' },
        },
    },
    gameIds: ['g9k-xe-ui-tuyet', 'g9k-chip-courier', 'g9k-command-car'],
    related: ['world/9kship', 'world/solar-system-journey'],
    newsSlugs: ['chip-news-launch'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
