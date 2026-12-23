import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-tinh-nham',
    topic: 'puzzle',
    date: '2026-12-23T11:40',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/mental-math/1-times-1440x900.webp',
            crop: [450, 215, 540],
            vi: '9 × 8: lấy 80 bớt 8 là ra 72, khỏi cần đọc cả bảng nhân.',
            en: '9 × 8: take 80, drop 8, and you have 72 without reciting the whole table.',
        },
        {
            from: 'docs/nghiep-vu/anh/mental-math/2-right-1440x900.webp',
            crop: [450, 215, 540],
            vi: '8 + 51 = 59. Chọn đúng thì ô chuyển xanh rồi sang câu mới.',
            en: '8 + 51 = 59. A right answer turns green and the next sum comes up.',
        },
        {
            from: 'docs/nghiep-vu/anh/mental-math/3-wrong-1440x900.webp',
            crop: [450, 215, 540],
            vi: 'Chọn sai thì game ghi luôn đáp án đúng. Ở đây 15 và 5 chỉ khác nhau đúng 10.',
            en: 'After a miss the game shows the right answer. Here 15 and 5 are exactly 10 apart.',
        },
    ],
    vi: {
        title: 'Tính nhẩm 60 giây: mẹo cộng trừ nhân chia của Chip',
        dek: 'Nhìn chữ số cuối, làm tròn rồi bù, đọc phép chia thành phép nhân. Mấy mẹo nhỏ giúp Chip giữ chuỗi điểm nhân ×5.',
        story: [
            'Sáng nay Chip đi mua 9 cái bánh, mỗi cái 8 nghìn. Chip đứng đếm ngón tay, đếm tới ngón chân, vẫn chưa ra.',
            'Bác bán bánh cười: "Lấy 10 cái rồi trả lại 1 cái". Mười cái là 80, bớt 8, còn 72. Ủa, dễ vậy sao!',
            'Về nhà Chip thử hết các phép khác. Hoá ra số nào cũng có một lối đi tắt, tìm ra lối nào là khoái lối đó.',
        ],
        steps: [
            'Bấm "Bắt đầu". Phép tính hiện ở giữa, bên dưới là bốn đáp án.',
            'Chạm đáp án đúng. Câu mới hiện ra liền.',
            'Cứ đúng 3 câu liền thì điểm nhân thêm một bậc. Đúng 12 câu liền là tới ×5, mức cao nhất.',
            'Chọn sai thì chuỗi về ×1 và mất 3 giây. Game ghi đáp án đúng ngay dưới phép tính.',
            'Phép tính lớn dần: 5 câu đầu là phép cộng nhỏ, sau đó có thêm trừ, rồi nhân, rồi chia.',
        ],
        tips: [
            'Nhìn chữ số cuối trước. Đáp án sai thường chỉ lệch 1, 2 hoặc 3, nên chữ số cuối đã loại được gần hết.',
            'Hai đáp án có cùng chữ số cuối thì chúng cách nhau 10 hoặc 20. Lúc đó mới cần nhìn hàng chục.',
            'Nhân với 9: nhân với 10 rồi bớt đi một lần. 9 × 8 là 80 bớt 8, bằng 72.',
            'Cộng số gần tròn chục: 47 + 38 thì lấy 47 + 40 rồi bớt 2, được 85.',
            'Phép chia thì đọc ngược thành phép nhân. 20 ÷ 4 nghĩa là "4 nhân mấy bằng 20?".',
            'Khi đã lên ×5, mỗi câu đúng được 50 điểm. Chậm một nhịp mà đúng vẫn lợi hơn chọn vội rồi về ×1.',
        ],
        facts: [
            'Dấu = xuất hiện lần đầu trong sách của Robert Recorde năm 1557. Ông chọn hai vạch song song vì không có hai thứ nào bằng nhau hơn thế.',
            'Dấu + và dấu − có mặt trong sách in từ năm 1489, trong một cuốn dạy tính toán buôn bán của Johannes Widmann.',
            'Bảng nhân từ 2 đến 9 có 64 phép tính. Vì 7 × 8 cũng bằng 8 × 7, bạn chỉ cần nhớ 36 kết quả.',
            'Cộng từ 1 tới 10 thật gọn: ghép 1 với 10, 2 với 9, 3 với 8... được 5 cặp, cặp nào cũng bằng 11, tổng là 55.',
        ],
        who: 'Các bạn đã học bảng nhân, và cả người lớn muốn khởi động đầu óc buổi sáng.',
        time: 'Mỗi lượt 60 giây, đó là luật của game. Chơi một lượt rồi nghỉ cũng vui.',
        dare: 'Chip giữ được chuỗi ×5 rồi. Bạn thử xem mình nối được bao nhiêu câu liền nhé?',
        share: {
            question: '9 cái bánh, mỗi cái 8 nghìn: bạn tính nhẩm mất mấy giây',
            topic: 'các mẹo tính nhẩm',
            subject: 'Toán',
        },
    },
    en: {
        title: '60-Second Maths: Chip’s shortcuts for sums in your head',
        dek: 'Look at the last digit, round up and pay back, turn division into times tables. Small tricks that keep the ×5 multiplier going.',
        story: [
            'This morning I went to buy 9 buns at 8 coins each. I counted on my fingers, then on my toes, and still had no answer.',
            'The baker laughed: "Take 10 and give one back." Ten buns are 80, minus 8 is 72. Oh, is it that easy?',
            'At home I tried all the other sums. Every number seems to have a shortcut, and finding one feels great.',
        ],
        steps: [
            'Press "Start". The sum appears in the middle with four answers under it.',
            'Tap the right answer. The next sum comes up straight away.',
            'Every 3 right in a row raise the multiplier by one. After 12 in a row you reach ×5, the highest.',
            'A miss sends you back to ×1 and costs 3 seconds. The game writes the right answer under the sum.',
            'The sums grow: the first 5 are small additions, then subtraction joins, then times, then division.',
        ],
        tips: [
            'Look at the last digit first. Wrong answers are often only 1, 2 or 3 away, so the last digit rules most of them out.',
            'Two answers with the same last digit are 10 or 20 apart. Only then do you need to check the tens.',
            'Times 9: do times 10, then take one away. 9 × 8 is 80 minus 8, which is 72.',
            'Adding a number close to a ten: for 47 + 38, do 47 + 40 and take away 2 to get 85.',
            'Read a division backwards. 20 ÷ 4 means "4 times what makes 20?".',
            'At ×5 every right answer is worth 50 points. A calm right answer beats a rushed one that drops you to ×1.',
        ],
        facts: [
            'The = sign first appeared in a book by Robert Recorde in 1557. He chose two parallel lines because no two things can be more equal.',
            'The + and − signs were in print by 1489, in a book on trade arithmetic by Johannes Widmann.',
            'The tables from 2 to 9 hold 64 sums. Since 7 × 8 equals 8 × 7, you only need to remember 36 results.',
            'Adding 1 to 10 is neat: pair 1 with 10, 2 with 9, 3 with 8... You get 5 pairs of 11, so the total is 55.',
        ],
        who: 'Children who know their times tables, and grown-ups who want a morning warm-up.',
        time: 'A round is 60 seconds, that is the rule of the game. One round and a rest is fun too.',
        dare: 'I kept a ×5 streak going. How many can you get right in a row?',
        share: {
            question: '9 buns at 8 coins each: how fast can you do it in your head',
            topic: 'mental maths shortcuts',
            subject: 'maths',
        },
    },
    cards: {
        zh: '先看个位数，凑整再补回，把除法读成乘法。Chip 的心算小窍门。',
        es: 'Mira la última cifra, redondea y compensa, convierte la división en tabla. Los atajos de Chip para calcular de cabeza.',
        hi: 'पहले आख़िरी अंक देखें, पूरा दहाई बनाकर घटाएँ, भाग को गुणा की तरह पढ़ें। Chip के मन में हिसाब के आसान तरीके।',
        ar: 'انظر إلى الرقم الأخير أولًا، وقرّب ثم عوّض، واقرأ القسمة كضرب. حيل Chip للحساب الذهني.',
        fr: 'Regarde le dernier chiffre, arrondis puis corrige, lis la division comme une table. Les astuces de Chip pour le calcul mental.',
        pt: 'Olhe o último algarismo, arredonde e compense, leia a divisão como tabuada. Os atalhos do Chip para contas de cabeça.',
        ru: 'Смотрите на последнюю цифру, округляйте и возвращайте лишнее, читайте деление как умножение. Приёмы устного счёта от Chip.',
        ja: '一の位を先に見る、きりのよい数にして戻す、わり算はかけ算で読む。Chipの暗算のコツ。',
        ko: '끝자리를 먼저 보고, 십 단위로 맞춘 뒤 빼고, 나눗셈은 곱셈으로 읽어요. Chip의 암산 요령.',
        it: 'Guarda l’ultima cifra, arrotonda e correggi, leggi la divisione come una tabellina. I trucchi di Chip per il calcolo a mente.',
    },
};

export default article;
