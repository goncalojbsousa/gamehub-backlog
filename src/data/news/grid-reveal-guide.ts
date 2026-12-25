import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-grid-reveal',
    topic: 'puzzle',
    date: '2026-12-23T13:40',
    chipOnCover: 'shown',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/grid-reveal/guide-2-15x15-1440x900.webp',
            crop: [170, 90, 760],
            vi: 'Lưới 15×15: cột có số 3, 2, 7 nghĩa là ba đoạn, theo đúng thứ tự từ trên xuống.',
            en: 'A 15×15 grid: 3, 2, 7 above a column means three runs, in that order from top to bottom.',
        },
        {
            from: 'docs/nghiep-vu/anh/grid-reveal/guide-1-10x10-1440x900.webp',
            crop: [200, 110, 760],
            vi: 'Lưới 10×10: hàng số 9 tô xong thì số mờ đi, ô còn lại tự gạch ✕.',
            en: 'A 10×10 grid: once the row of 9 is done its number fades and the last cell is crossed ✕ for you.',
        },
        {
            from: 'docs/nghiep-vu/anh/grid-reveal/guide-3-deer-1440x900.webp',
            crop: [180, 95, 800],
            vi: 'Giải xong, các ô đổi sang màu thật: một chú nai!',
            en: 'Solved! The cells turn into real colours: a deer!',
        },
    ],
    vi: {
        title: 'Chip Tranh Ô Số: đọc số, tô ô, hiện ra con vật',
        dek: 'Những con số bên lề kể cho bạn biết tô ô nào. Mẹo suy luận để giải tranh từ 5×5 tới 15×15 mà không cần đoán.',
        story: [
            'Chip nhìn tờ giấy kẻ ô, bên lề toàn số là số. Ơ, bài tập toán à? Chip định chuồn...',
            'Nhưng có một hàng ghi số 5, mà hàng ấy đúng năm ô. Vậy tô hết còn gì! Xong hàng đó, hàng bên cạnh cũng lộ ra theo.',
            'Tô tới ô cuối thì hai cái tai nhô lên. Meo! Con mèo đứng trong đó từ nãy giờ mà không nói gì cả.',
        ],
        steps: [
            'Nhìn số bên trái mỗi hàng và trên mỗi cột. Mỗi số là độ dài một đoạn ô tô liền nhau, theo đúng thứ tự.',
            'Chọn "Tô" rồi chạm hoặc kéo để tô ô. Giữa hai đoạn luôn có ít nhất một ô trống.',
            'Chọn "Gạch" để đánh dấu ✕ vào ô chắc chắn trống. Trên máy tính, bấm chuột phải là gạch.',
            'Bí thì bấm "Gợi ý", đồng hồ cộng 15 giây.',
            'Giải xong, bức tranh đổi màu và một con vật hiện ra. Bấm "Xem kết quả" để xem sao.',
        ],
        tips: [
            'Bắt đầu từ số lớn. Hàng 10 ô có số 7: đẩy đoạn sát trái rồi sát phải, bốn ô ở giữa lúc nào cũng được tô.',
            'Số 0 thì cả hàng trống, game tự gạch sẵn cho bạn. Nhìn mấy hàng đó trước cho gọn mắt.',
            'Tô được vài ô ở hàng thì quay sang xem cột. Hàng giúp cột, cột giúp hàng.',
            'Tô nhầm bị cộng 10 giây và mất một sao. Chưa chắc thì khoan tô, tìm chỗ khác chắc hơn.',
            'Dùng gợi ý vẫn có thể đủ ba sao, miễn là kịp giờ và không tô nhầm ô nào.',
        ],
        facts: [
            'Mỗi tranh chỉ có đúng một lời giải. Máy tính đã giải thử cả 31 tranh để chắc chắn bạn không bao giờ phải đoán.',
            'Ria mèo rất nhạy, giúp mèo cảm nhận đồ vật quanh mình cả trong bóng tối.',
            'Gạc của nai đực rụng đi và mọc lại mỗi năm.',
            'Răng cửa của thỏ mọc suốt đời, nên thỏ phải gặm cỏ và cành cây để mài răng.',
        ],
        who: 'Bạn thích câu đố và suy luận. Mới chơi thì bắt đầu ở chặng Làm quen, hai tranh đầu chỉ 5×5.',
        time: 'Khoảng 1 phút cho tranh nhỏ, 5–10 phút cho tranh 15×15. Mỗi ngày còn có một tranh của ngày.',
        dare: 'Không tô nhầm ô nào trong tranh 10×10 đầu tiên: bạn làm được không?',
        share: {
            question: 'Chỉ nhìn những con số bên lề, bạn có đoán ra con vật trong tranh không',
            topic: 'cách suy luận từng bước từ con số',
            subject: 'Toán',
        },
    },
    en: {
        title: 'Chip Grid Reveal: read, fill, meet the animal',
        dek: 'The numbers along the edge tell you which cells to fill. Tips for solving pictures from 5×5 to 15×15 without guessing.',
        story: [
            'I looked at a sheet of squares with numbers all along the edge. Is this maths homework? I was ready to sneak away...',
            'But one row said 5, and it had exactly five squares. So fill them all! With that row done, the next one gave itself away.',
            'At the very last cell two ears popped up. Meow! The cat had been standing there all along without a word.',
        ],
        steps: [
            'Look at the numbers left of each row and above each column. Each number is the length of one run of filled cells, in order.',
            'Pick "Fill" and tap or drag to fill cells. There is always at least one empty cell between two runs.',
            'Pick "Cross" to put a ✕ on cells that must be empty. On a computer, right-click does the same.',
            'Stuck? Press "Hint", and the clock adds 15 seconds.',
            'When it is solved, the picture turns to colour and an animal appears. Press "See the result" for your stars.',
        ],
        tips: [
            'Start with big numbers. In a row of 10 with a 7, push the run far left, then far right: the four middle cells are filled either way.',
            'A 0 means the whole row is empty, and the game crosses it out for you. Look at those rows first.',
            'After a few cells in a row, turn to the columns. Rows help columns and columns help rows.',
            'A wrong cell adds 10 seconds and costs a star. Not sure? Wait, and find a safer spot.',
            'You can use a hint and still get three stars, as long as you are in time and fill no wrong cell.',
        ],
        facts: [
            'Each picture has exactly one solution. A computer solved all 31 of them to make sure you never have to guess.',
            'A cat’s whiskers are very sensitive and help it feel its way, even in the dark.',
            'A stag’s antlers fall off and grow back every year.',
            'A rabbit’s front teeth never stop growing, so it gnaws grass and twigs to wear them down.',
        ],
        who: 'Anyone who likes puzzles and reasoning. New to it? Start with the warm-up pictures; the first two are only 5×5.',
        time: 'About 1 minute for a small one, 5–10 minutes for a 15×15. There is also a puzzle of the day.',
        dare: 'Not one wrong cell in the first 10×10 picture: can you do it?',
        share: {
            question: 'From the numbers along the edge alone, can you find the animal in the picture',
            topic: 'step-by-step reasoning with numbers',
            subject: 'maths',
        },
    },
    cards: {
        zh: '看数字，填格子，小动物就会出现。31 幅图，每幅只有一个答案，不用猜。',
        es: 'Lee los números, rellena las casillas y aparece un animal. 31 dibujos con una sola solución.',
        hi: 'संख्याएँ पढ़ें, खाने भरें और जानवर देखें। 31 चित्र, हर एक का एक ही हल।',
        ar: 'اقرأ الأرقام ولوّن المربعات ليظهر حيوان. 31 صورة لكل منها حل واحد فقط.',
        fr: 'Lis les nombres, remplis les cases et un animal apparaît. 31 images, une seule solution chacune.',
        pt: 'Leia os números, preencha as casas e surge um animal. 31 desenhos, cada um com uma só solução.',
        ru: 'Читайте числа, закрашивайте клетки — появится зверь. 31 картинка, у каждой одно решение.',
        ja: '数字を読んでマスをぬると動物が登場。全31枚、答えは必ず1つ、当てずっぽうは不要。',
        ko: '숫자를 읽고 칸을 칠하면 동물이 나타나요. 그림 31개, 정답은 하나뿐이에요.',
        it: 'Leggi i numeri, riempi le caselle e appare un animale. 31 disegni, una sola soluzione ciascuno.',
    },
};

export default article;
