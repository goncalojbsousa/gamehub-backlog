import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-do-min',
    topic: 'puzzle',
    date: '2026-12-23T11:55',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/minesweeper/1-first-tap-1440x900.webp',
            crop: [352, 76, 738],
            vi: 'Mới chạm một ô mà cả vùng trống mở ra. Các con số viền quanh là manh mối đầu tiên.',
            en: 'One tap opens a whole empty area. The numbers along its edge are the first clues.',
        },
        {
            from: 'docs/nghiep-vu/anh/minesweeper/2-flags-1440x900.webp',
            crop: [269, 0, 900],
            vi: 'Mức Dễ, đã cắm 5 cờ. Số nào đủ cờ quanh nó thì các ô còn lại an toàn.',
            en: 'Easy level with 5 flags planted. When a number has all its flags, the rest around it is safe.',
        },
        {
            from: 'docs/nghiep-vu/anh/minesweeper/3-hard-done-1440x900.webp',
            crop: [640, 0, 700],
            vi: 'Mức Khó, 45 mìn, đã mở hết các ô an toàn. Pháo giấy rơi xuống!',
            en: 'Hard level, 45 mines, every safe square open. Down comes the confetti!',
        },
    ],
    vi: {
        title: 'Dò mìn: đọc con số, cắm lá cờ, mở ô an toàn cùng Chip',
        dek: 'Mỗi con số là một manh mối. Chip chỉ ba thế hay gặp, cách cắm cờ gọn tay và mẹo mở nhiều ô chỉ với một lần chạm.',
        story: [
            'Chip đánh rơi mười quả bóng nước dưới lá khô trong sân. Giẫm trúng một quả là ướt hết cả đuôi!',
            'Chip nhấc một chiếc lá lên, bên dưới có ghi số 1. À, vậy quanh đây có đúng một quả thôi.',
            'Cứ thế Chip vừa nhấc lá vừa đếm, nghi chỗ nào thì cắm lá cờ chỗ đó. Cuối buổi sân sạch bong, đuôi vẫn khô. Hãnh diện ghê!',
        ],
        steps: [
            'Chọn "Dễ" (10 mìn), "Vừa" (25 mìn) hoặc "Khó" (45 mìn), rồi bấm "Bắt đầu".',
            'Chạm một ô bất kỳ. Lần chạm đầu không bao giờ trúng mìn và luôn mở ra một vùng trống.',
            'Con số cho biết có bao nhiêu mìn trong các ô chạm nó, kể cả ô chéo. Ô để trống nghĩa là quanh nó không có mìn.',
            'Nghi ô nào có mìn thì nhấn giữ để cắm cờ, trên máy tính thì bấm chuột phải. Bạn cũng có thể gạt nút "Mở" sang "Cắm cờ" ở dưới bàn.',
            'Số nào đã đủ cờ quanh nó thì chạm vào chính số đó, các ô còn lại quanh nó tự mở.',
            'Mở hết các ô không có mìn là xong. Không bắt buộc cắm đủ cờ.',
        ],
        tips: [
            'Đếm ô chưa mở quanh một số. Nếu vừa bằng số đó thì ô nào cũng có mìn, cắm cờ hết.',
            'Số đã đủ cờ thì phần còn lại quanh nó an toàn. Hai mẹo này đủ để qua nhiều bàn mức Dễ.',
            'Thấy 1-2-1 nằm sát một hàng ô chưa mở: mìn nằm đối diện hai số 1, ô đối diện số 2 an toàn.',
            'Thấy 1-1 bắt đầu từ mép bàn, cạnh một hàng ô chưa mở: ô thứ ba tính từ mép an toàn.',
            'Kiểm lại cờ trước khi chạm vào số. Cắm nhầm một lá là lần mở nhanh đó có thể trúng mìn.',
            'Có bàn tới cuối vẫn phải đoán một ô. Nhìn "Mìn còn" để đếm cho kỹ. Thua thì lượt đó không tính điểm, chơi bàn mới thôi.',
        ],
        facts: [
            'Một ô có nhiều nhất 8 ô chạm nó, ô ở mép có 5, ô ở góc có 3. Vì vậy số lớn nhất là 8, còn ở góc nhiều nhất là 3.',
            'Mức Dễ cứ khoảng 8 ô thì có 1 mìn. Mức Khó thì hơn 5 ô đã có 1 mìn.',
            'Năm 2000, nhà toán học Richard Kaye chứng minh rằng xét xem một bàn dò mìn có hợp lý hay không là bài toán rất khó cho máy tính khi bàn thật lớn.',
            'Ngoài đời, có những chú chuột túi khổng lồ châu Phi được huấn luyện để ngửi ra mìn còn sót dưới đất. Chúng nhẹ nên không làm mìn nổ.',
        ],
        who: 'Bạn thích làm thám tử với con số. Mới chơi thì bắt đầu ở mức Dễ, bàn 9×9.',
        time: 'Khoảng 1–3 phút mức Dễ, 10 phút trở lên mức Khó.',
        dare: 'Chip vừa dọn sạch một bàn 45 mìn. Bạn thử bàn 10 mìn trước nhé?',
        share: {
            question: 'Thấy ba số 1-2-1 liền nhau, bạn có biết mìn nằm ở đâu không',
            topic: 'cách suy luận từ con số',
        },
        note: 'Đây là trò chơi suy luận. Ngoài đời, thấy vật lạ giống bom mìn thì đừng chạm vào, hãy tránh xa và báo người lớn hoặc công an.',
    },
    en: {
        title: 'Mine Finder: read the numbers, plant the flags, stay safe',
        dek: 'Every number is a clue. Chip shows three patterns that come up often, easy flagging and how to open many squares with one tap.',
        story: [
            'I dropped ten water balloons under the dry leaves in the yard. Step on one and your tail is soaked!',
            'I lifted a leaf and found the number 1 under it. So there was exactly one balloon close by.',
            'I went on lifting and counting, with a flag wherever I had a doubt. In the end the yard was clear and my tail was dry. So proud!',
        ],
        steps: [
            'Choose "Easy" (10 mines), "Medium" (25 mines) or "Hard" (45 mines), then press "Start".',
            'Tap any square. The first tap never hits a mine and always opens an empty area.',
            'A number says how many mines are in the squares that touch it, corners included. A blank square has none around it.',
            'Suspect a mine? Press and hold to flag it, or right-click on a computer. You can also switch "Open" to "Flag" under the board.',
            'When a number has all its flags, tap the number itself and the other squares around it open.',
            'Open every square without a mine and you are done. You do not have to flag them all.',
        ],
        tips: [
            'Count the closed squares around a number. If there are just as many, each one hides a mine, so flag them all.',
            'When a number has its flags, everything else around it is safe. These two tips clear many Easy boards.',
            'A 1-2-1 along a row of closed squares: the mines face the two 1s, and the square facing the 2 is safe.',
            'A 1-1 that starts at the edge of the board, along a row of closed squares: the third square from the edge is safe.',
            'Check your flags before you tap a number. With one flag in the wrong place, that quick opening may hit a mine.',
            'Some boards still need a guess at the end. Count with "Mines left" first. A lost round has no score, so just start a new board.',
        ],
        facts: [
            'A square touches at most 8 others, 5 at the edge and 3 in a corner. So the biggest number is 8, and 3 in a corner.',
            'On Easy about 1 square in 8 hides a mine. On Hard it is 1 in a little more than 5.',
            'In 2000 the mathematician Richard Kaye proved that checking whether a mine board makes sense is a very hard problem for computers when the board is huge.',
            'In real life, African giant pouched rats are trained to smell mines left in the ground. They are light, so they do not set them off.',
        ],
        who: 'Anyone who likes detective work with numbers. New players can start on Easy, a 9×9 board.',
        time: 'About 1–3 minutes on Easy, 10 minutes or more on Hard.',
        dare: 'I just cleared a board with 45 mines. Will you try one with 10 first?',
        share: {
            question: 'You see 1-2-1 in a row: do you know where the mines are',
            topic: 'how to reason from numbers',
        },
        note: 'This is a logic game. In real life, never touch anything that looks like a bomb or mine. Move away and tell a grown-up or the police.',
    },
    cards: {
        zh: '每个数字都是线索。和 Chip 一起读数字、插旗子、打开安全的格子。',
        es: 'Cada número es una pista. Lee los números, pon banderas y abre casillas seguras con Chip.',
        hi: 'हर संख्या एक सुराग है। Chip के साथ संख्याएँ पढ़ें, झंडे लगाएँ और सुरक्षित खाने खोलें।',
        ar: 'كل رقم دليل. اقرأ الأرقام وضع الأعلام وافتح المربعات الآمنة مع Chip.',
        fr: 'Chaque nombre est un indice. Lis les nombres, plante des drapeaux et ouvre les cases sûres avec Chip.',
        pt: 'Cada número é uma pista. Leia os números, ponha bandeiras e abra casas seguras com o Chip.',
        ru: 'Каждое число — подсказка. Читайте числа, ставьте флажки и открывайте безопасные клетки вместе с Chip.',
        ja: '数字はどれも手がかり。Chipと数字を読み、旗を立てて、安全なマスを開けよう。',
        ko: '숫자 하나하나가 단서예요. Chip과 함께 숫자를 읽고 깃발을 꽂고 안전한 칸을 열어요.',
        it: 'Ogni numero è un indizio. Leggi i numeri, pianta le bandierine e apri le caselle sicure con Chip.',
    },
};

export default article;
