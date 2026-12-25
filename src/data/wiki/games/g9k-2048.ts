import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-2048',
    text: {
        vi: {
            title: 'Ghép số 2048',
            summary: 'Ghép số 2048 là game xếp số trên lưới 4×4: vuốt để dồn ô, hai ô giống nhau nhập thành một, và cố giữ lưới còn chỗ trống.',
            body: `Ghép số 2048 là game xếp số trên một lưới 4×4. Mỗi lần vuốt, mọi ô số cùng trượt về một phía, và hai ô giống nhau chạm nhau thì nhập thành một ô gấp đôi. Đích quen thuộc là ô 2048, nhưng tới đó rồi bạn vẫn chơi tiếp được.

## Cách chơi

Trên điện thoại, vuốt trên lưới theo bốn hướng. Trên máy tính, dùng phím mũi tên, hoặc giữ chuột rồi kéo.

Sau mỗi lần ô di chuyển, một ô mới hiện ở chỗ trống: thường là số 2, đôi khi là số 4. Ghép được ô nào thì bạn được cộng đúng số ghi trên ô mới. Khi lưới kín và không còn cặp nào ghép được, lượt chơi kết thúc. Muốn dừng sớm thì bấm "Kết thúc lượt", điểm vẫn được tính.

## Mẹo cho người mới

- **Dồn về một góc.** Ưu tiên vuốt xuống, rồi trái, rồi phải, và chỉ vuốt lên khi hết cách. Cho máy thử 300 lượt, cách này ra được ô 256 ở khoảng một nửa số lượt. Vuốt bừa thì chưa tới một phần mười.
- **Để ý hướng vuốt khi có ba ô giống nhau.** Hai ô nằm phía bạn vuốt tới sẽ nhập trước. Hàng 2, 2, 2 vuốt sang trái thành 4, 2; vuốt sang phải thành 2, 4.
- **Mỗi lần vuốt, một ô chỉ nhập một lần.** Hàng 4, 2, 2 vuốt sang trái thành 4, 4. Phải vuốt thêm lần nữa mới ra 8.
- **Vuốt mà không ô nào nhúc nhích thì không sao.** Game không thêm ô mới, bạn cứ thử hướng khác.

## Học được gì

Chơi một hồi, bạn sẽ quen với dãy số nhân đôi: 2, 4, 8, 16, 32, 64... Từ 2 lên tới 2048 chỉ cần nhân đôi mười lần.

## Dành cho ai

Game hợp với người thích sắp xếp gọn gàng và nghĩ trước một, hai nước. Không có đồng hồ, nên bạn nghĩ bao lâu cũng được. Bạn nhỏ chỉ cần nhận ra hai số giống nhau là chơi được.

## Câu hỏi thường gặp

**Có ô 2048 rồi thì game dừng không?** Không. Bạn ghép tiếp cho tới khi hết nước đi.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': 'Tới khi hết nước đi, không tính giờ', 'Điểm': 'Tổng các số ghép được' },
        },
        en: {
            title: '2048 Number Merge',
            summary: '2048 Number Merge is a number puzzle on a 4×4 grid: slide the tiles, merge equal pairs into one, and keep enough room to go on.',
            body: `2048 Number Merge is a number puzzle on a 4×4 grid. With every swipe all the tiles slide the same way, and two equal tiles that meet become one tile worth double. The classic goal is the 2048 tile, but you can keep playing after you get there.

## How to play

On a phone, swipe the grid in any of four directions. On a computer, use the arrow keys, or hold the mouse button and drag.

After each move a new tile appears in an empty space: usually a 2, now and then a 4. Every merge adds the number on the new tile to your score. When the grid is full and no pair can merge, the round is over. To stop early, press "End round"; your score still counts.

## Tips for new players

- **Build toward one corner.** Prefer down, then left, then right, and swipe up only when nothing else moves. In a 300-round computer test, this reached a 256 tile about half the time. Random swiping managed it in fewer than one round in ten.
- **With three equal tiles, mind the direction.** The two nearest the side you swipe toward merge first. A row of 2, 2, 2 becomes 4, 2 when swiped left and 2, 4 when swiped right.
- **A tile merges only once per swipe.** Swipe 4, 2, 2 to the left and you get 4, 4. It takes another swipe to make 8.
- **A swipe that moves nothing is harmless.** No new tile appears, so just try another way.

## What you can learn

After a while the doubling numbers feel familiar: 2, 4, 8, 16, 32, 64... It takes only ten doublings to go from 2 to 2048.

## Who is it for?

People who like tidying things up and thinking a move or two ahead. There is no clock, so take as long as you like. Young children can play as soon as they can spot two matching numbers.

## Common questions

**Does the game stop at 2048?** No. You go on merging until no move is left.
`,
            infobox: { Modes: '1 player', 'One round': 'Until no move is left, no clock', Score: 'Sum of all merged tiles' },
        },
    },
    gameIds: ['g9k-2048'],
    newsSlugs: ['merge-2048-guide'],
    related: ['games/g9k-mental-math', 'games/g9k-sudoku'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
