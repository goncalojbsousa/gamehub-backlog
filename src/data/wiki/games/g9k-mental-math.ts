import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-mental-math',
    text: {
        vi: {
            title: 'Tính nhẩm 60 giây',
            summary: 'Tính nhẩm 60 giây là game chọn đáp án cộng, trừ, nhân, chia trong một phút. Đúng liên tiếp thì điểm nhân tới ×5, và hai người chơi chung máy được.',
            body: `Tính nhẩm 60 giây là game giải toán nhanh. Phép tính hiện ở giữa màn hình, bên dưới có bốn đáp án, và bạn có một phút để giải càng nhiều câu càng tốt. Không cần giấy bút, chỉ cần cái đầu và một ngón tay.

## Cách chơi

Bấm hoặc chạm vào đáp án bạn cho là đúng, câu mới hiện ra ngay. Mỗi câu đúng được 10 điểm nhân với số ở ô "Chuỗi đúng". Cứ 3 câu đúng liền nhau thì số ấy tăng một bậc, cao nhất là ×5. Chọn sai thì chuỗi về ×1 và đồng hồ mất 3 giây.

Phép tính khó dần theo số câu bạn đã đúng: mở đầu là cộng số nhỏ, rồi có thêm trừ, nhân và chia.

Ở chế độ "2 người cùng máy", mỗi người có nửa màn hình và một bàn phím số để gõ đáp án. Mỗi người chọn một trong năm mức, từ "Cộng trong 10" tới "Cả bốn phép".

## Mẹo cho người mới

- **Tính chữ số cuối trước.** Thường chỉ còn một hoặc hai đáp án có chữ số cuối đó.
- **Hai đáp án trùng chữ số cuối thì so hàng chục.** Các đáp án sai chỉ lệch 1, 2, 3 hoặc 10 so với đáp án đúng.
- **Giữ chuỗi quan trọng hơn vội.** Sai một câu khi đang ở ×5, 12 câu đúng kế tiếp chỉ được 300 điểm thay vì 600.
- **Hai người nên chọn mức riêng.** Em nhỏ cộng trong 10, anh chị làm cả bốn phép, vẫn chung một đồng hồ.

## Học được gì

Game cho bạn luyện lại những phép tính đã học: cộng trừ trong 100, bảng nhân và bảng chia. Sau mỗi câu sai, đáp án đúng hiện ra ngay. Game không giảng cách tính, nên hợp để luyện tập hơn là học bài mới.

## Dành cho ai

Chơi một mình hợp với bạn đã làm quen bảng nhân, và người lớn muốn khởi động đầu óc. Bạn nhỏ hơn có thể chơi 2 người ở mức dễ.

## Câu hỏi thường gặp

**Chơi hai người có trừ giờ khi sai không?** Không. Đáp án đúng hiện lên một chút rồi sang câu mới, chỉ chuỗi đúng phải bắt đầu lại.

**Điểm chơi hai người có thành kỷ lục không?** Không. Chế độ này chỉ để chơi vui cùng nhau.
`,
            infobox: { 'Chế độ': '1 người, hoặc 2 người cùng máy', 'Một lượt': '60 giây', 'Điểm': '10 điểm mỗi câu đúng, nhân tới ×5' },
        },
        en: {
            title: '60-Second Mental Math',
            summary: '60-Second Mental Math is a quick sums game: pick the right answer for one minute, build a streak worth up to ×5, or play two on one device.',
            body: `60-Second Mental Math is a quick-fire sums game. A problem appears in the middle of the screen with four answers below it, and you have one minute to solve as many as you can. No pen, no paper, just your head and one finger.

## How to play

Click or tap the answer you think is right and the next problem appears straight away. Each right answer is worth 10 points times the number in the "Streak" box. Every 3 right in a row push that number up a step, to ×5 at most. A wrong pick drops you back to ×1 and costs 3 seconds.

The problems get harder as you get more right: small additions first, then subtraction, multiplication and division join in.

In "2 on one device" mode, each player gets half of the screen and a number pad to type answers. Each picks one of five levels, from "Add to 10" to "All four".

## Tips for new players

- **Work out the last digit first.** Usually only one or two of the answers end in it.
- **If two answers share a last digit, compare the tens.** Wrong answers are only ever 1, 2, 3 or 10 away from the right one.
- **Protect the streak rather than rush.** Miss once at ×5 and your next 12 right answers earn 300 points instead of 600.
- **With two players, pick separate levels.** A younger child can add to 10 while an older one does all four, on the same clock.

## What you can learn

The game gives you practice with sums you have already met: adding and subtracting, times tables and division. After a miss it shows the right answer at once. It does not explain methods, so it suits practice better than a first lesson.

## Who is it for?

Solo play suits anyone who has started on times tables, and adults who want a warm-up for the brain. Younger children can join in with two players on an easy level.

## Common questions

**Do wrong answers cost time with two players?** No. The right answer shows for a moment, then the next problem comes up. Only the streak starts over.

**Do two-player scores count as records?** No. That mode is just for fun together.
`,
            infobox: { Modes: '1 player, or 2 on one device', 'One round': '60 seconds', Score: '10 points per right answer, up to ×5' },
        },
    },
    gameIds: ['g9k-tinh-nham'],
    newsSlugs: ['mental-math-guide'],
    related: ['games/g9k-2048', 'games/g9k-sudoku'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
