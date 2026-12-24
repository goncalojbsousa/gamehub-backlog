import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-tower-stack',
    text: {
        vi: {
            title: 'Xây tháp',
            summary: 'Xây tháp là game canh nhịp chỉ cần một ngón tay: thả từng tầng nhà từ cần cẩu đung đưa, chồng tháp càng cao càng tốt.',
            body: `Xây tháp là game canh nhịp chơi bằng một ngón tay. Cần cẩu treo từng tầng nhà đung đưa trên cao, bạn chọn đúng lúc để thả cho nó đáp lên tháp. Bạn có ba trái tim, và điểm là số tầng xếp được.

## Cách chơi

Chạm vào màn hình để thả. Trên máy tính, bạn bấm chuột, phím cách hoặc Enter đều được.

Tầng nhà lệch chưa tới nửa thì vẫn đứng vững. Lệch quá nửa thì nó nghiêng rồi rơi, và bạn mất một trái tim. Mất cả ba là hết lượt.

Đặt gần như khít sẽ hiện chữ "Hoàn hảo!". Ô "Hoàn hảo" đếm số lần khít liên tiếp để bạn tự thách mình, còn điểm vẫn là số tầng.

## Mẹo cho người mới

- **Thả ngay tầng đầu tiên.** Nó treo yên ở giữa, và mặt đất chỗ nào cũng đỡ được.
- **Canh theo tầng trên cùng.** Tầng nhà rơi thẳng xuống, nên chỉ cần mép của nó khớp với mép tầng ngay bên dưới. Chân tháp lệch cũng không sao.
- **Lỡ nhịp thì chờ vòng sau.** Không có đồng hồ. Cần cẩu cứ đưa qua đưa lại tới khi bạn thả.
- **Đừng để tháp trôi xa khỏi giữa.** Khi một tầng đáp lệch chừng hai thân nhà so với chính giữa, cần cẩu sẽ vung rộng hơn nhiều và dây dài ngắn thất thường cho tới hết lượt. Tháp lệch dần thì đặt tầng kế nhích về giữa.
- **Chuẩn bị cho tầng 5 và tầng 10.** Từ tầng 5 tháp bắt đầu lắc nhẹ. Từ tầng 10 cần cẩu đưa rộng gấp đôi, lúc đó đứng vững là đủ, không cần khít.

## Dành cho ai

Ai cũng chơi được, kể cả bạn chưa biết đọc. Một lượt ngắn, dừng lúc nào cũng tiện, nên hợp với vài phút chờ đợi. Bạn cũng có thể chuyền tay nhau, mỗi người xây một tháp rồi so số tầng.

## Câu hỏi thường gặp

**Rơi một tầng thì tháp có thấp đi không?** Không. Bạn mất một trái tim, còn các tầng đã xếp vẫn nguyên.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': 'Tới khi rơi 3 tầng', 'Điểm': 'Số tầng xếp được' },
        },
        en: {
            title: 'Tower Builder',
            summary: 'Tower Builder is a one-finger timing game: drop each floor from a swinging crane and stack the tower as high as you can.',
            body: `Tower Builder is a timing game you play with one finger. A crane swings each floor of a building high in the air, and you choose the moment to let it land on the tower. You have three hearts, and your score is the number of floors you stack.

## How to play

Tap the screen to drop. On a computer you can click, or press Space or Enter.

A floor that is less than half off the edge stays put. More than half and it tips over and falls, and you lose a heart. Lose all three and the round is over.

A nearly exact fit shows "Perfect!". The "Perfect" box counts how many you make in a row, as a challenge to yourself; the score is still the number of floors.

## Tips for new players

- **Drop the first floor right away.** It hangs still in the middle, and the ground will hold it anywhere.
- **Aim at the top floor only.** Floors fall straight down, so just line up the edges with the floor right below. A crooked base does not matter.
- **Missed the beat? Wait for the next swing.** There is no clock. The crane keeps going back and forth until you drop.
- **Keep the tower near the middle.** When a floor lands about two building-widths off centre, the crane swings much wider and its rope changes length for the rest of the round. If the tower is drifting, nudge the next floor back toward the middle.
- **Be ready at floors 5 and 10.** From floor 5 the tower sways a little. From floor 10 the crane swings twice as wide, so a safe landing is enough and a perfect one can wait.

## Who is it for?

Anyone, including children who cannot read yet. Rounds are short and easy to stop, so it fits a few minutes of waiting. You can also pass the device around, build a tower each and compare floors.

## Common questions

**Does the tower get shorter when a floor falls?** No. You lose a heart, but the floors already stacked stay where they are.
`,
            infobox: { Modes: '1 player', 'One round': 'Until 3 floors fall', Score: 'Number of floors stacked' },
        },
    },
    gameIds: ['g9k-xay-thap'],
    newsSlugs: ['tower-stack-guide'],
    related: ['games/g9k-star-raid', 'games/g9k-bridge-builder'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
