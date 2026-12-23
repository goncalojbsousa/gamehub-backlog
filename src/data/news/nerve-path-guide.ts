import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-nerve-path',
    topic: 'puzzle',
    health: true,
    date: '2026-12-23T10:04',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/nerve-path/desktop-vi-5-mid-game.webp',
            crop: [800, 62, 636],
            vi: 'Một bàn có hai đường tín hiệu: gõ nhẹ dưới gối và hạt bụi bay tới mắt.',
            en: 'A board with two signals: a tap below the knee and a speck of dust near the eye.',
        },
        {
            from: 'docs/nghiep-vu/anh/nerve-path/guide-signal-1440x900.webp',
            crop: [640, 50, 800],
            vi: 'Rụt tay rồi mới thấy nóng: từ tuỷ sống, đốm sáng chạy về cơ tay và lên não.',
            en: 'Pull back, then feel it: from the spinal cord the sparks run to the arm and up to the brain.',
        },
        {
            from: 'docs/nghiep-vu/anh/nerve-path/guide-stars-1440x900.webp',
            crop: [720, 180, 720],
            vi: 'Đủ ba sao: nối đúng đường, gọn và kịp nhịp. Bảng còn kể chuyện vì sao mắt vẫn nhìn được con bướm.',
            en: 'All three stars: right route, short and in time. The card also tells how the eyes stay on the butterfly.',
        },
    ],
    vi: {
        title: 'Chip Nối Đường Thần Kinh: 30 câu đố, mỗi bàn ba sao',
        dek: 'Chạm cốc nóng, bắt bóng, dừng đèn đỏ: nối tín hiệu từ giác quan tới cơ sao cho ngắn mà vẫn kịp nhịp. Đây là cách lấy 3 sao.',
        story: [
            'Chip chạm nhẹ vào cốc trà nóng. Tay rụt lại rồi Chip mới kêu "nóng!". Ủa, sao tay biết trước cả Chip?',
            'Vì tín hiệu đi đường tắt qua tuỷ sống. Lệnh rụt tay chạy xuống ngay, còn tin báo lên não thì tới sau.',
            'Trong game này, bạn là người vẽ những con đường ấy. Vẽ khéo thì bạn nhỏ trong tranh bắt được cả quả bóng.',
        ],
        steps: [
            'Kéo từ giác quan màu xanh, tới trung tâm màu tím, rồi tới cơ màu đỏ.',
            'Đi vòng qua xương. Kéo đè lên dây khác thì dây kia bị gỡ.',
            'Đổi sang "Bao myelin" rồi chạm vào dây để bọc. Đoạn trần mất 3 nhịp, đoạn có bao chỉ mất 1.',
            'Bấm "Truyền tín hiệu" và xem đốm sáng chạy.',
            'Ba sao gồm: nối đúng đường, dùng ít ô nhất, mọi tín hiệu kịp nhịp.',
        ],
        tips: [
            'Nối cho ngắn trước, bọc bao sau. Dây ngắn thì cần ít bao hơn.',
            'Bàn có hai đường: dành bao cho đường bị giới hạn nhịp gắt hơn.',
            'Để ý số "0 / 6 ô" ở nút Nối dây. Đó là số ô ít nhất có thể, đúng số đó là có sao.',
            'Bí thì bấm bóng đèn. Gợi ý miễn phí và không trừ sao.',
            'Làm lại một bàn lúc nào cũng được, sao chỉ tăng chứ không giảm. Đủ mười bàn thì bấm "Khép lại ngày" để mở ngày mới.',
        ],
        facts: [
            'Phản xạ đầu gối nối thẳng từ neuron cảm giác sang neuron vận động, chỉ qua một synapse.',
            'Sợi to có bao myelin dẫn tín hiệu khoảng 80–120 mét mỗi giây. Sợi nhỏ không bao chỉ khoảng 0,5–2 mét.',
            'Chiếu sáng một mắt thì đồng tử mắt kia cũng co theo.',
            'Dừng khi thấy đèn đỏ là việc phải học mới có, không phải phản xạ bẩm sinh.',
        ],
        who: 'Bạn thích câu đố. Không tính tốc độ tay, nên ông bà chơi cũng được.',
        time: 'Mỗi bàn khoảng một phút, một ngày trong game có mười bàn.',
        dare: 'Chip lấy 3 sao ở bàn bắt bóng rồi. Bạn có tìm ra đường ngắn nhất không?',
        share: {
            question: 'Chạm cốc nóng, vì sao tay rụt lại trước khi bạn kịp kêu',
            topic: 'đường đi của tín hiệu thần kinh',
            subject: 'Khoa học tự nhiên',
        },
        note: 'Đây là kiến thức chung, không thay lời khuyên của bác sĩ.',
    },
    en: {
        title: 'Chip and the Nerve Path: 30 puzzles, three stars each',
        dek: 'A hot cup, a flying ball, a red light: join the signal from sense to muscle, short and in time. Here is how to get 3 stars.',
        story: [
            'I touched a hot cup of tea. My hand pulled back, and only then I said “hot!”. How did my hand know before me?',
            'The signal took a short cut through the spinal cord. The order to pull back left at once, while the news for the brain arrived later.',
            'In this game you draw those roads. Draw them well and the child in the picture even catches the ball.',
        ],
        steps: [
            'Drag from the blue sense, to the purple centre, to the red muscle.',
            'Go around the bones. Dragging over another line removes that line.',
            'Switch to “Myelin” and tap a line to wrap it. A bare piece takes 3 beats, a wrapped one only 1.',
            'Press “Send the signal” and watch the spark run.',
            'Three stars: the right path, the fewest tiles, and every signal in time.',
        ],
        tips: [
            'Make it short first, wrap it second. A short line needs less myelin.',
            'Two lines on one board? Keep the myelin for the one with the tighter limit.',
            'Look at “0 / 6 cells” on the Wire button: 6 is the fewest tiles possible, and matching it earns the star.',
            'Stuck? Press the light bulb. Hints are free and cost no stars.',
            'Redo a board at any time. Stars only go up. After ten boards, press “Finish the day” to open a new one.',
        ],
        facts: [
            'The knee reflex goes straight from a sensory neuron to a motor neuron, across a single synapse.',
            'Thick fibres with myelin carry signals at about 80–120 metres per second, thin bare ones at only about 0.5–2.',
            'Shine a light into one eye and the pupil of the other shrinks too.',
            'Stopping at a red light is something we learn, not a reflex we are born with.',
        ],
        who: 'Puzzle lovers. Hand speed does not count, so grandparents can play too.',
        time: 'About a minute a board, ten boards in each game day.',
        dare: 'Chip got 3 stars for catching the ball. Can you find the shortest path too?',
        share: {
            question: 'Why does your hand leave a hot cup before you can say “hot”',
            topic: 'how nerve signals travel',
            subject: 'science',
        },
        note: 'This is general knowledge, not a replacement for a doctor’s advice.',
    },
    cards: {
        zh: '把信号从感官连到肌肉，又短又准时。30 关，每关三颗星。',
        es: 'Une la señal del sentido al músculo, corta y a tiempo. 30 puzles, tres estrellas cada uno.',
        hi: 'संकेत को इंद्रिय से मांसपेशी तक छोटे रास्ते से समय पर जोड़ें। 30 पहेलियाँ, हर एक में तीन सितारे।',
        ar: 'صِل الإشارة من الحاسة إلى العضلة بأقصر طريق وفي الوقت. 30 لغزًا وثلاث نجوم لكل منها.',
        fr: 'Relie le signal du sens au muscle, court et à temps. 30 énigmes, trois étoiles chacune.',
        pt: 'Ligue o sinal do sentido ao músculo, curto e no tempo. 30 desafios, três estrelas cada.',
        ru: 'Проведите сигнал от чувства к мышце коротко и вовремя. 30 задач по три звезды.',
        ja: '感覚から筋肉まで、短く、間に合うように信号をつなごう。30問、各3つ星。',
        ko: '감각에서 근육까지 짧고 제때에 신호를 이어요. 30문제, 문제마다 별 세 개.',
        it: 'Collega il segnale dal senso al muscolo, breve e in tempo. 30 rompicapi da tre stelle.',
    },
};

export default article;
