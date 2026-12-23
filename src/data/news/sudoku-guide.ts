import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-sudoku',
    topic: 'puzzle',
    date: '2026-12-23T11:50',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/sudoku/1-easy-start-1440x900.webp',
            crop: [590, 90, 700],
            vi: 'Bảng số bên cạnh lưới. Số nhỏ ở góc mỗi phím cho biết còn thiếu mấy số đó.',
            en: 'The keys beside the grid. The small number on each key says how many are still missing.',
        },
        {
            from: 'docs/nghiep-vu/anh/sudoku/2-notes-1440x900.webp',
            crop: [196, 0, 600],
            vi: 'Khối trên cùng bên trái: hai ô cùng ghi chú 3 và 9, nên ô trống còn lại phải là 6.',
            en: 'The top left box: two squares both note 3 and 9, so the last empty one must be 6.',
        },
        {
            from: 'docs/nghiep-vu/anh/sudoku/3-hint-1440x900.webp',
            crop: [196, 0, 600],
            vi: '"Gợi ý" điền giúp số 3 màu xanh lá, đồng hồ cộng thêm 30 giây.',
            en: '"Hint" fills in the green 3, and 30 seconds are added to the clock.',
        },
    ],
    vi: {
        title: 'Sudoku 4 mức: tìm ô chỉ có một lời đáp cùng Chip',
        dek: 'Từ Dễ tới Rất khó, đề nào cũng gỡ được bằng suy luận. Chip chỉ cách nhìn số còn thiếu, ghi chú gọn và gỡ thế bí.',
        story: [
            'Chip dọn tiệc cho chín bạn. Bàn nào cũng phải có đủ chín món, không món nào được lặp. Nghe thì dễ...',
            'Chip đặt bánh vào chỗ này thì hàng kia có hai cái bánh. Dời sang chỗ khác thì cột bên lại trùng. Chip ngồi thở dài.',
            'Rồi Chip thấy một chiếc ghế mà tám món đã ở quanh đó hết rồi. Còn đúng một món thôi! Từ chiếc ghế ấy, cả bàn tiệc tự xếp xong.',
        ],
        steps: [
            'Chọn mức "Dễ", "Vừa", "Khó" hoặc "Rất khó", rồi bấm "Bắt đầu".',
            'Chạm một ô trống rồi chọn số từ 1 tới 9. Trên máy tính thì dùng phím mũi tên và phím số.',
            'Mỗi hàng, mỗi cột và mỗi khối 3×3 có đủ chín số, không số nào lặp lại.',
            'Chưa chắc thì bật "Ghi chú" để viết các số có thể vào ô. Bấm lần nữa để tắt.',
            'Số sai hiện màu đỏ ngay và được đếm ở mục "Lỗi". Bấm "Hoàn tác" hoặc "Xoá" để sửa.',
            'Bí quá thì bấm "Gợi ý": game điền đúng một ô và cộng 30 giây vào thời gian.',
        ],
        tips: [
            'Bắt đầu từ hàng, cột hay khối đã gần đầy. Ít ô trống thì dễ thấy số còn thiếu.',
            'Chạm vào một số có sẵn, mọi số giống nó sáng màu vàng. Nhìn vậy là biết khối nào chưa có số đó.',
            'Lấy một số, ví dụ số 7, rồi nhìn từng khối. Hàng và cột nào có 7 thì gạch đi, nhiều khi chỉ còn lại một ô.',
            'Hai ô trong một khối cùng ghi chú hai số giống nhau thì hai số đó thuộc về chúng. Xoá hai số ấy ở các ô khác trong khối.',
            'Khi bạn điền một số, ghi chú số đó ở cùng hàng, cột và khối tự biến mất. Cứ điền số chắc chắn trước.',
            'Không cần đoán. Chip thử 240 đề, mỗi mức 60 đề, đề nào cũng có đúng một lời giải.',
        ],
        facts: [
            'Tên Sudoku rút gọn từ một câu tiếng Nhật, ý là "mỗi chữ số chỉ được đứng một mình".',
            'Có khoảng 6.670 tỉ tỉ cách điền kín một lưới 9×9 đúng luật. Hai nhà toán học tính ra con số chính xác năm 2005.',
            'Một đề cần ít nhất 17 số cho sẵn thì mới có thể có đúng một lời giải. Năm 2012, một nhóm nghiên cứu ở Ireland xác nhận điều này bằng máy tính.',
            'Đề mức Dễ trong game cho sẵn 62 số, mức Rất khó cho 35 số.',
        ],
        who: 'Bạn nhỏ đã biết đếm tới 9 chơi được mức Dễ. Người thích suy luận có mức Rất khó.',
        time: 'Dễ thì vài phút, Rất khó có khi nửa tiếng. Đề đang giải dở chưa lưu lại được.',
        dare: 'Chip vừa xong một đề mức Vừa, không lỗi nào. Bạn thử một đề không cần gợi ý nhé?',
        share: {
            question: 'Bạn có giải được một đề Sudoku mà không cần đoán không',
            topic: 'cách suy luận bằng cách loại trừ',
            subject: 'Toán',
        },
    },
    en: {
        title: 'Sudoku in 4 levels: find the square with only one answer',
        dek: 'From Easy to Very hard, every puzzle can be solved by thinking. Chip shows how to spot missing numbers and keep tidy notes.',
        story: [
            'I set the tables for nine friends. Each table needs all nine dishes and none of them twice. Sounds easy...',
            'I put a cake here, and that row had two cakes. I moved it, and now the column had two. I sat down and sighed.',
            'Then I saw a chair with eight of the dishes around it already. Just one was left! From that chair the whole party fell into place.',
        ],
        steps: [
            'Choose "Easy", "Medium", "Hard" or "Very hard", then press "Start".',
            'Tap an empty square and pick a number from 1 to 9. On a computer use the arrow and number keys.',
            'Every row, every column and every 3×3 box holds all nine numbers with no repeats.',
            'Not sure? Turn on "Notes" and write the possible numbers in the square. Press again to turn it off.',
            'A wrong number turns red at once and is counted under "Mistakes". Use "Undo" or "Erase" to fix it.',
            'Really stuck? "Hint" fills one square correctly and adds 30 seconds to your time.',
        ],
        tips: [
            'Start with a row, column or box that is nearly full. With few gaps the missing number is easy to see.',
            'Tap a number on the grid and all its twins light up yellow. Now you can see which boxes still need it.',
            'Take one number, say 7, and look at each box. Cross out rows and columns that have a 7. Often one square is left.',
            'If two squares in a box note the same two numbers, those numbers belong to them. Remove both from the other squares of the box.',
            'When you fill in a number, its notes in the same row, column and box disappear. So fill in the sure ones first.',
            'No guessing needed. I checked 240 puzzles, 60 for each level, and every one had exactly one solution.',
        ],
        facts: [
            'The name Sudoku is short for a Japanese sentence that means "each digit must stay single".',
            'There are about 6,670 billion billion ways to fill a 9×9 grid by the rules. Two mathematicians worked out the exact number in 2005.',
            'A puzzle needs at least 17 given numbers to have just one solution. In 2012 a research team in Ireland confirmed it by computer.',
            'An Easy puzzle in this game starts with 62 numbers, a Very hard one with 35.',
        ],
        who: 'Children who can count to 9 can play Easy. Lovers of logic have Very hard.',
        time: 'Easy takes a few minutes, Very hard perhaps half an hour. An unfinished puzzle is not saved.',
        dare: 'I just finished a Medium puzzle without a mistake. Will you try one without hints?',
        share: {
            question: 'Can you solve a Sudoku without guessing',
            topic: 'reasoning by elimination',
            subject: 'maths',
        },
    },
    cards: {
        zh: '四个难度，道道可以推理解开。和 Chip 一起找出只有一个答案的格子。',
        es: 'Cuatro niveles que se resuelven pensando. Busca con Chip la casilla que solo tiene una respuesta.',
        hi: 'चार स्तर, हर पहेली सोचकर हल होती है। Chip के साथ वह खाना खोजें जिसका एक ही जवाब है।',
        ar: 'أربعة مستويات تُحل كلها بالتفكير. ابحث مع Chip عن المربع الذي له جواب واحد فقط.',
        fr: 'Quatre niveaux à résoudre par la logique. Cherche avec Chip la case qui n’a qu’une seule réponse.',
        pt: 'Quatro níveis que se resolvem pensando. Procure com o Chip a casa que só tem uma resposta.',
        ru: 'Четыре уровня, и каждый решается логикой. Найдите вместе с Chip клетку, где возможен только один ответ.',
        ja: '4つのレベル、どれも考えれば解ける。Chipと「答えがひとつだけのマス」を探そう。',
        ko: '네 단계 모두 추리로 풀 수 있어요. Chip과 함께 답이 하나뿐인 칸을 찾아보세요.',
        it: 'Quattro livelli da risolvere ragionando. Cerca con Chip la casella che ha una sola risposta.',
    },
};

export default article;
