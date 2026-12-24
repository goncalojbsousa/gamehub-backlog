import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-cell-patrol',
    text: {
        vi: {
            title: 'Chip Tuần Tra Tế Bào',
            summary: 'Chip Tuần Tra Tế Bào là game né và đánh trùm: nhìn thẻ của từng tế bào lạ rồi cử tế bào T hay tế bào NK đi dọn.',
            body: `Chip Tuần Tra Tế Bào là game né bóng và đánh trùm. Bạn là một đại thực bào ở nửa dưới màn hình. Phía trên là một khối tế bào lạ, và bạn phải cử đúng loại bạch cầu lên dọn.

## Cách chơi

Đội bạch cầu tự bay tới tế bào mà nó nhận ra. Việc của bạn là di chuyển, đổi loại bạch cầu và né những quả bóng ru ngủ.

| Việc cần làm | Máy tính | Điện thoại |
| --- | --- | --- |
| Di chuyển | Di chuột, W A S D hoặc phím mũi tên | Kéo ngón tay |
| Đổi tế bào T và tế bào NK | Phím cách | Chạm nhanh hoặc bấm nút đổi |
| Dán kháng thể | E | Nút chữ Y |

Mỗi tế bào trong khối cho bạn một manh mối:

- Thẻ xanh có ngôi sao: cử tế bào T.
- Đeo mặt nạ, giấu thẻ: cử tế bào NK.
- Giơ phanh: dán kháng thể trước, rồi cử tế bào NK.
- Thẻ trái tim: tế bào khoẻ mạnh, cả đội để yên.

Ăn virus trôi ngang để gọi thêm bạch cầu. Trúng bóng ru ngủ 6 lần thì hết lượt. Game có năm khối, khối sau nhiều trò hơn khối trước.

## Mẹo cho người mới

- **Nhìn thẻ ở khối giữa.** Khối lớn cũng đổi trò, nên đang cử tế bào T vẫn có lúc phải đổi ngay sang NK.
- **Đợi nhiều bạn giơ phanh rồi mới dán kháng thể.** Nhãn có tác dụng 7 giây, và lúc đó tế bào NK nhận ra mọi tế bào lạ.
- **Hứng mảnh vụn rơi xuống.** Chúng cho điểm và nạp lại kháng thể.
- **Tranh thủ lúc khối đổi chiêu.** Khi đó bóng ru ngủ trên sân biến mất hết, rất hợp để đi ăn virus.
- **Đừng đứng chờ virus lấy điểm.** Ở mỗi khối, chỉ 30 con đầu có điểm. Dọn nhanh thì được thưởng thêm.

## Học được gì

Tế bào trong cơ thể bày ra ngoài những mảnh protein nhỏ, và tế bào T đọc các mảnh đó. Tế bào NK thì để ý những tế bào thiếu "thẻ". Trong game mỗi loại bạch cầu lo một loại thẻ, còn ngoài đời phức tạp hơn nhiều, và có những tế bào lạ vẫn trốn được.

## Dành cho ai

Game hợp với người thích né tránh và nhận dạng nhanh. Hai người chơi chung một máy được: một bạn giữ tế bào T, một bạn giữ tế bào NK.

## Câu hỏi thường gặp

**Lần sau có phải chơi lại từ khối đầu không?** Không. Bạn chọn bắt đầu từ bất cứ khối nào đã tới.
`,
            infobox: { 'Chế độ': '1 người, hoặc 2 người chung một máy', 'Số màn': '5 khối tế bào lạ', 'Điểm': 'Tế bào lạ dọn được, nhân theo chuỗi' },
        },
        en: {
            title: 'Chip and the Cell Patrol',
            summary: 'Chip and the Cell Patrol is a dodging boss game: read the card on each odd cell, then send T cells or NK cells to clear it.',
            body: `Chip and the Cell Patrol is a game of dodging and big bosses. You are a macrophage in the lower half of the screen. Above you floats a clump of odd cells, and you need to send the right kind of white blood cell to clear it.

## How to play

Your team flies by itself to the cells it can recognise. Your part is to move, swap the kind of white cell and dodge the sleepy bubbles.

| What to do | Computer | Phone |
| --- | --- | --- |
| Move | Mouse, W A S D or arrow keys | Drag your finger |
| Swap T cells and NK cells | Space | Quick tap, or the swap button |
| Attach antibodies | E | The Y button |

Every cell in the clump gives you a clue:

- A blue card with a star: send T cells.
- A mask and no card: send NK cells.
- Holding a brake: attach antibodies first, then send NK cells.
- A heart card: a healthy cell, which your team leaves alone.

Eat the viruses drifting past to call more white cells. After 6 hits from sleepy bubbles the round ends. There are five clumps, each with more tricks than the last.

## Tips for new players

- **Check the big one's card too.** The core changes its trick as well, so you may need to swap to NK cells right in the middle of a good run.
- **Wait for several brakes before using antibodies.** The labels last 7 seconds, and during that time NK cells recognise every odd cell.
- **Catch the falling crumbs.** They give points and refill your antibodies.
- **Use the moment when the clump changes its trick.** All the sleepy bubbles on the field vanish, so it is a good time to eat viruses.
- **Do not wait around for virus points.** Only the first 30 at each clump score. Clearing a clump quickly earns a bonus.

## What you can learn

Cells in the body show small pieces of protein on the outside, and T cells read those pieces. NK cells notice cells whose "card" is missing. In the game each white cell handles one kind of card. Real life is far more complicated, and some odd cells do manage to hide.

## Who is it for?

Players who like dodging and spotting things quickly. Two people can share one device: one has the T cells, the other the NK cells.

## Common questions

**Do I have to start from the first clump every time?** No. You can begin at any clump you have already reached.
`,
            infobox: { Modes: '1 player, or 2 players on one device', Stages: '5 clumps of odd cells', Score: 'Odd cells cleared, multiplied by your chain' },
        },
    },
    gameIds: ['g9k-cell-patrol'],
    newsSlugs: ['cell-patrol-guide'],
    related: ['games/g9k-immune-team'],
    sources: [
        { title: 'Physiology, MHC Class I. StatPearls, NCBI Bookshelf', url: 'https://ncbi.nlm.nih.gov/books/NBK556022', accessed: '2026-12-22' },
        { title: 'Immune selection during tumor checkpoint inhibition therapy paves way for NK-cell “missing self” recognition (2017). PubMed Central', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5537320', accessed: '2026-12-22' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
