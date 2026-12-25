import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-english-hunt',
    text: {
        vi: {
            title: 'Chip Tìm Đồ Bằng Tiếng Anh',
            summary: 'Chip Tìm Đồ Bằng Tiếng Anh là game tìm đồ trong tranh: nghe một từ hay một câu tiếng Anh rồi chạm đúng món đồ.',
            body: `Chip Tìm Đồ Bằng Tiếng Anh là game tìm đồ trong tranh. Bạn nghe một từ hay một câu tiếng Anh rồi chạm vào đúng món được gọi tên. Có sáu bức tranh: căn bếp, lớp học, công viên, chợ quê, phòng ngủ và bãi biển.

## Cách chơi

Chạm hoặc bấm chuột vào món đồ, máy tính hay điện thoại đều như nhau. Nút loa đọc lại câu hỏi, còn nút kính lúp soi sáng vùng có món cần tìm.

Mỗi tranh có ba màn, xong màn trước thì mở màn sau:

- **Từ:** một từ đơn, như "spoon".
- **Cụm từ:** có thêm màu, cỡ hay số lượng, như "a green apple".
- **Câu:** một câu ngắn nói vị trí, hoặc một câu đố nhỏ.

Mỗi lượt có 8 món, không đếm ngược. Đúng ngay lần đầu 7 món trở lên thì được ba sao. "Tranh của ngày" có 10 món, ai chơi hôm đó cũng gặp đề giống nhau.

## Mẹo cho người mới

- **Cứ từ từ.** Chậm mà đúng ngay lần đầu vẫn được 100 điểm. Nhanh chỉ thêm tối đa 25.
- **Nghe hết cả cụm từ.** Trong tranh hay có hai món cùng tên khác màu, ví dụ quả táo xanh và quả táo đỏ.
- **Chạm nhầm cũng học được.** Game đọc và ghi tên món bạn vừa chạm, kèm nghĩa. Điểm của câu đó giảm, nhưng bạn không bị trừ điểm đã có.
- **Chơi lại một tranh.** Từ chưa tìm ra sẽ được hỏi trước, nên hai lượt là gặp hết từ đơn của tranh đó.
- **Khi đã quen, bật "Chỉ nghe".** Chữ được ẩn đi, và mỗi câu đúng ngay lần đầu thêm 25 điểm.

## Học được gì

Game có 86 từ về đồ vật quanh bạn, cùng các từ chỉ màu, số và vị trí như on, in, under. Từ đã tìm nằm trong Sổ từ, có hình, phiên âm, nghĩa và nút nghe. Giọng đọc do máy tạo, theo tiếng Anh kiểu Anh. Danh sách từ do Game9K tự chọn, không thay cho sách học ở trường.

## Dành cho ai

Game hợp với bạn nhỏ mới học tiếng Anh, từ khoảng 5 tuổi. Người lớn ngồi cùng có thể đọc theo giọng trong game.

## Câu hỏi thường gặp

**Không bật tiếng được thì sao?** Bạn vẫn chơi được. Chữ và phiên âm hiện ngay trên thẻ câu hỏi.
`,
            infobox: { 'Chế độ': '1 người', 'Một lượt': '8 món, khoảng 1–2 phút', 'Số màn': '6 tranh, mỗi tranh 3 màn' },
        },
        en: {
            title: 'Chip’s English Hunt',
            summary: 'Chip’s English Hunt is a picture-search game: hear an English word or sentence, then tap the thing it names.',
            body: `Chip's English Hunt is a game of finding things in a picture. You hear an English word or sentence, then tap the thing it names. There are six pictures: a kitchen, a classroom, a park, a market, a bedroom and a beach.

## How to play

Tap or click the thing you hear; it works the same on a computer and a phone. The speaker button reads the question again, and the magnifying glass lights up the part of the picture to search.

Each picture has three stages, and finishing one opens the next:

- **Words:** a single word, such as "spoon".
- **Phrases:** a colour, size or number is added, as in "a green apple".
- **Lines:** a short sentence about where something is, or a little riddle.

A round has 8 things to find and no countdown. Get at least 7 right at the first tap for three stars. The picture of the day has 10 things, the same for everyone who plays that day.

## Tips for new players

- **Take your time.** A slow answer that is right the first time is still worth 100 points. Being quick adds 25 at most.
- **Listen to the whole phrase.** There are often two things with the same name in different colours, such as a green apple and a red one.
- **Wrong taps teach you something too.** The game reads and shows the name of what you touched. That question is worth less, but you never lose points you already have.
- **Play a picture again.** Words you have not found yet come first, so two rounds cover all the single words in it.
- **Once you feel sure, switch on "Listen only".** The text is hidden, and each first-tap answer earns 25 extra points.

## What you can learn

The game has 86 words for everyday things, along with colours, numbers and words of place such as on, in and under. Words you have found go into the Word book with a picture, their pronunciation and a button to hear them. The voice is computer-made and speaks British English. Game9K chose the word list itself; it does not replace a school course.

## Who is it for?

Children who are starting English, from about age 5. A grown-up sitting beside them can repeat the words along with the game.

## Common questions

**What if I cannot turn the sound on?** You can still play. The words and their pronunciation are shown on the question card.
`,
            infobox: { Modes: '1 player', 'One round': '8 things, about 1–2 minutes', Stages: '6 pictures, 3 stages each' },
        },
    },
    gameIds: ['g9k-english-hunt'],
    newsSlugs: [],
    related: ['games/g9k-animal-guess', 'games/g9k-earth-pin'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
