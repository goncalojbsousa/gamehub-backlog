import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-chip-courier',
    text: {
        vi: {
            title: 'Chip Giao Hàng',
            summary: 'Chip Giao Hàng là game lái xe 3D: chở hàng qua thị trấn kênh đào, thả đúng vòng vàng của từng khách trước khi hết giờ.',
            body: `Chip Giao Hàng là game lái xe 3D trong một thị trấn kênh đào. Bạn lái chiếc xe của Chip, đi theo mũi tên cam và giao từng kiện hàng đúng thứ tự. Giao hết trước khi hết giờ là qua màn.

## Cách chơi

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Chạy, phanh | W và S, hoặc ↑ và ↓ | Nút "CHẠY" và "PHANH" |
| Rẽ | A và D | Nút "TRÁI" và "PHẢI" |
| Thả hàng | Phím cách | Chạm thẻ khách hàng |
| Tăng tốc | Shift | Nút "TĂNG TỐC" |
| Bấm còi | Q | Nút còi |

Thẻ vàng ở dưới cho biết khách tiếp theo và còn cách bao xa. Hãy đi bên phải và dừng đèn đỏ như ngoài đường thật. Mỗi vé phạt trừ điểm và trừ 3 giây.

Màn 1 có bốn khách. Càng về sau càng đông khách. Lái xong, bạn nhận tem để đổi xe và đồ trang trí trong "GARA", giá ghi sẵn.

## Mẹo cho người mới

- **Giữ ga khi hiện số 1.** Xe sẽ xuất phát tên lửa và bạn được 75 điểm. Giữ sớm hơn thì xe chỉ khụ khụ.
- **Nhìn đèn ngay sau đó.** Xe đang lao rất nhanh, nên rất dễ vượt đèn đỏ ở ngã tư đầu tiên. Buông ga sớm để kịp dừng.
- **Chờ chữ "TRÚNG TÂM" rồi mới thả.** Bạn được thêm điểm, và chuỗi giao hàng tăng hai nấc thay vì một.
- **Rẽ chậm thôi.** Xe không lùi được, nên lao quá ngã rẽ là phải đi vòng.
- **Gặp thùng lớn thì phanh.** Thùng lớn chỉ dỡ được khi xe đã chạy thật chậm trong vòng vàng.

## Dành cho ai

Game hợp với người thích lái xe và ngắm phố. Bạn nhỏ có thể cứ đi chậm, giao từng nhà. Người thích điểm cao thì tập trúng tâm và giữ chuỗi.

## Câu hỏi thường gặp

**Làm sao được ba sao?** Giao hết hàng, không có vé phạt nào và còn ít nhất 12 giây.

**Vì sao hàng dễ vỡ không được cộng thêm điểm?** Có thể xe đã va quẹt hoặc bị phạt trên đường. Hàng còn nguyên mới có điểm thưởng.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': 'Khoảng 2 phút mỗi màn', 'Điểm': 'Điểm giao hàng của một màn, tối đa 3 sao' },
        },
        en: {
            title: 'Chip Courier',
            summary: 'Chip Courier is a 3D driving game: carry parcels through a canal town and drop each one in the customer\'s golden ring before time is up.',
            body: `Chip Courier is a 3D driving game set in a town of canals. You drive Chip's van, follow the orange arrows and deliver each parcel in order. Deliver them all before time runs out and the stage is yours.

## How to play

| What to do | Computer | Phone |
| --- | --- | --- |
| Drive, brake | W and S, or ↑ and ↓ | "DRIVE" and "BRAKE" buttons |
| Turn | A and D | "LEFT" and "RIGHT" buttons |
| Drop a parcel | Space | Tap the customer card |
| Turbo | Shift | "TURBO" button |
| Honk | Q | Horn button |

The yellow card at the bottom shows who is next and how far away they are. Keep right and stop at red lights, just like on a real street. Each ticket costs points and 3 seconds.

Stage 1 has four customers, and later stages have more. Driving earns you stamps to trade for vans and roof toppers in the "GARAGE", where every price is shown.

## Tips for new players

- **Hold the gas when the 1 appears.** You get a rocket start and 75 points. Any earlier and the van just splutters.
- **Then look at the lights at once.** The van is going very fast, so it is easy to run the red light at the first crossing. Let go of the gas early.
- **Wait for "BULLSEYE" before you drop.** You get extra points, and your chain grows by two steps instead of one.
- **Take corners slowly.** The van has no reverse, so missing a turn means going around.
- **Brake for large crates.** They only come off when the van is almost at a crawl inside the ring.

## Who is it for?

Anyone who likes driving and looking around a pretty town. Younger players can go slowly, one house at a time. If you want high scores, practise bullseyes and keep the chain going.

## Common questions

**How do I get three stars?** Deliver everything with no tickets and at least 12 seconds left.

**Why did my fragile parcel earn no bonus?** The van probably bumped into something or got a ticket on the way. Only unbroken goods earn the bonus.
`,
            infobox: { Mode: '1 player', 'One round': 'About 2 minutes a stage', Score: 'Delivery points for one stage, up to 3 stars' },
        },
    },
    gameIds: ['g9k-chip-courier'],
    newsSlugs: ['chip-courier-guide'],
    related: ['world/chip', 'games/g9k-chip-taxi-puzzle', 'games/g9k-snow-plow'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
