import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-command-car',
    text: {
        vi: {
            title: 'Chip Ra Lệnh',
            summary: 'Chip Ra Lệnh là game tập lập trình: ghép các khối lệnh để xe tự hành của Chip lấy mẫu đá rồi dừng đúng ở trạm.',
            body: `Chip Ra Lệnh là game tập lập trình bằng khối lệnh. Bạn không lái xe trực tiếp. Bạn xếp sẵn một danh sách lệnh, bấm "Chạy", rồi xem chiếc xe tự hành của Chip làm đúng từng lệnh.

## Cách chơi

Chạm hoặc kéo các khối "Đi tới", "Rẽ trái", "Rẽ phải" vào khung chương trình. Xe phải lấy hết mẫu đá và dừng đúng ở trạm có cờ xanh. Trên máy tính, phím mũi tên thêm lệnh, phím cách để chạy, S để chạy từng lệnh.

Có 28 màn ở bốn nơi, mỗi nơi dạy một ý mới:

| Nơi | Ý mới |
| --- | --- |
| Sân tập | Xếp lệnh theo thứ tự |
| Mặt Trăng | Lặp lại nhiều lần |
| Sao Hoả | Nếu thế này thì làm thế kia |
| Chiều Sao Hoả | Gói nhiều lệnh vào khung A rồi gọi lại |

Càng ít khối càng nhiều sao. "Việc của ngày" là một đường mới mỗi ngày.

## Mẹo cho người mới

- **Chạy được đã, gọn tính sau.** Trên đường thẳng 6 ô, sáu khối "Đi tới" vẫn tới trạm nhưng chỉ một sao. Đổi thành khối "Lặp" 6 lần thì đủ ba sao.
- **Đếm vòng lặp cho kỹ.** Cũng đường ấy, lặp 5 lần thì xe dừng sớm, lặp 7 lần thì xe hết đường.
- **Rẽ xong vẫn phải đi.** Khối rẽ chỉ xoay xe tại chỗ. Trái và phải tính theo hướng xe đang nhìn.
- **Dùng "Từng lệnh" để tìm lỗi.** Dừng ở lệnh đầu tiên sai ý bạn và sửa đúng chỗ đó.

## Học được gì

Bạn làm quen với bốn ý của lập trình: thứ tự, vòng lặp, điều kiện và hàm. Giải xong một màn, bạn có thể xem chương trình của mình viết bằng JavaScript.

Xe thật trên Sao Hoả cũng nhận cả danh sách lệnh, vì tín hiệu từ Trái Đất phải đi khoảng 3 đến 22 phút mới tới. Đường đi trong game thì là tưởng tượng.

## Dành cho ai

Game hợp với người chưa từng lập trình. Bạn nhỏ chơi tốt ở Sân tập. Chương cuối về hàm đủ khó cho cả người lớn.

## Câu hỏi thường gặp

**"Gợi ý" có cho lời giải không?** Không. Lần đầu Chip nói một ý, lần sau Chip chỉ đường xe đi. Bạn vẫn tự ghép lệnh, và màn đó nhiều nhất hai sao.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '28, thêm Việc của ngày', 'Điểm': 'Càng ít khối lệnh càng cao' },
        },
        en: {
            title: 'Chip in Command',
            summary: 'Chip in Command is a first coding game: snap command blocks together so Chip\'s rover collects the samples and stops at the station.',
            body: `Chip in Command is a first coding game made of blocks. You do not steer the rover yourself. You line up a list of commands, press "Run" and watch Chip's rover do exactly what each one says.

## How to play

Tap or drag the blocks "Forward", "Turn left" and "Turn right" into the program. The rover must collect every rock sample and stop at the station with the blue flag. On a computer, the arrow keys add commands, Space runs them and S runs one at a time.

There are 28 levels in four places, and each place teaches a new idea:

| Place | New idea |
| --- | --- |
| Practice yard | Putting commands in order |
| The Moon | Repeating something many times |
| Mars | If this, then do that |
| Mars at dusk | Packing commands into frame A and calling it again |

Fewer blocks means more stars. "Job of the day" is a new road every day.

## Tips for new players

- **Make it work first, make it short later.** On a straight road of 6 tiles, six "Forward" blocks reach the station but earn one star. One "Repeat" set to 6 earns all three.
- **Count your loops carefully.** On that same road, repeating 5 times stops short and 7 times runs out of road.
- **After a turn you still have to move.** A turn block only spins the rover on the spot. Left and right are the rover's own.
- **Use "Step" to find a mistake.** Stop at the first command that is not what you meant and fix just that one.

## What you can learn

You meet four ideas from programming: order, loops, conditions and functions. After a level you can see your own program written in JavaScript.

Real Mars rovers get whole lists of commands too, because a signal from Earth takes about 3 to 22 minutes to arrive. The roads in the game are made up.

## Who is it for?

People who have never written a program. Young children do well in the Practice yard. The last chapter, about functions, can puzzle grown-ups too.

## Common questions

**Does "Hint" give the answer away?** No. The first time Chip shares an idea, the next time he shows the way the rover goes. You still build the commands, and that level gives two stars at most.
`,
            infobox: { Mode: '1 player', Levels: '28, plus a job of the day', Score: 'Fewer command blocks score more' },
        },
    },
    gameIds: ['g9k-command-car'],
    newsSlugs: [],
    related: ['space/moon'],
    sources: [
        { title: 'NASA, Speaking Percy\'s Language: How to Talk So Perseverance Will Listen', url: 'https://science.nasa.gov/blog/speaking-percys-language-how-to-talk-so-perseverance-will-listen/', accessed: '2026-12-23' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
