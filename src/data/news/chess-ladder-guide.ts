import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-co-vua-thang-dau',
    topic: 'puzzle',
    date: '2026-12-23T13:01',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/chess-ladder/1-ladder-1440x900.webp',
            crop: [95, 100, 650],
            vi: 'Thang đấu sau hai trận thắng. Mỗi thẻ ghi lối đánh của đối thủ, đọc kỹ trước khi vào ván.',
            en: 'The ladder after two wins. Each card tells you how that opponent plays, so read it before you start.',
        },
        {
            from: 'docs/nghiep-vu/anh/chess-ladder/2-little-su-queen-1440x900.webp',
            crop: [345, 150, 660],
            vi: 'Nước thứ ba, hậu của Bé Su ăn mã rồi đứng ngay trước mặt tốt trắng. Ăn lại được đó!',
            en: 'Move three: Little Su’s queen takes a knight and lands within reach of White’s pawn. Take her back!',
        },
        {
            from: 'docs/nghiep-vu/anh/chess-ladder/3-unlock-1440x900.webp',
            crop: [470, 235, 500],
            vi: 'Chiếu hết Bé Su thì Chú Tư được mở khoá.',
            en: 'Checkmate Little Su and Uncle Tu is unlocked.',
        },
    ],
    vi: {
        title: 'Cờ vua Thang Đấu: tám đối thủ, tám cách thắng',
        dek: 'Làm quen từ Bé Su 600 tới Ông Đức 2000: mỗi người đánh kiểu gì, nên đáp lại ra sao và dùng ba lần "Đi lại" thế nào.',
        story: [
            'Phòng cờ buổi tối, đèn bàn vàng ấm. Chip kéo ghế ngồi xuống trước Bé Su. "Chơi với em nha! Em mới thuộc cách đi con mã thôi."',
            'Nước thứ ba, hậu của Bé Su ăn luôn con mã của Chip. Ăn lại được mà! Vậy mà Chip mải ngắm cái đèn, nhập thành mất tiêu, thế là hậu trắng cũng đi theo.',
            'Chip gỡ từng chút, tới nước 19 mới chiếu hết được. Bé Su cười: "Anh chị giỏi quá. Ván sau em cẩn thận hơn." Chip gật đầu: "Chip cũng vậy!"',
        ],
        steps: [
            'Ở màn thang đấu, bấm "Vào đấu" trên thẻ của Bé Su. Những người sau còn khoá, thắng người trước mới mở.',
            'Bạn luôn cầm quân trắng và đi trước. Chạm một quân, rồi chạm ô có chấm xanh.',
            'Nhìn "Bảng ghi nước" để xem lại ván. Trong bảng, N là mã, B là tượng, R là xe, Q là hậu, K là vua.',
            'Lỡ tay thì bấm "Đi lại", mỗi ván được 3 lần. Khi thắng, mỗi lần đi lại trừ 100 điểm.',
            'Thắng rồi thì bấm nút "Đấu" có tên người kế, "Đấu lại", hoặc "Thang đấu" để về xem thành tích.',
            'Kéo để xoay bàn, hoặc bấm "Bàn 2D" để nhìn thẳng từ trên xuống.',
        ],
        tips: [
            'Bé Su (600) ham đưa hậu ra sớm, hay quên giữ quân. Giữ quân mình cho chắc, thấy hậu đứng chỗ ăn được thì ăn ngay.',
            'Chú Tư (800) thấy quân là ăn liền. Đừng để quân nào đứng một mình, có quân canh thì ăn xong chú phải trả lại.',
            'Cô Lan (1000) thủ chặt, còn Anh Khoa (1200) thích đổi quân. Với cô thì kiên nhẫn mở đường; với anh thì chỉ đổi khi đang hơn quân.',
            'Bà Năm (1400) đẩy tốt lấn đất. Giữ vài con tốt ở giữa bàn và đừng để tốt của bà đi tới hàng cuối thành hậu.',
            'Thầy Minh (1600) ra quân bài bản: mã, tượng, nhập thành, chiếm trung tâm. Cứ làm theo thầy là bạn học được cách mở ván.',
            'Chị Vy (1800) tấn công vua dồn dập, nên nhập thành sớm. Ông Đức (2000) ít sơ hở: đi chậm, kiểm tra từng nước.',
        ],
        facts: [
            'Điểm Elo mang tên Arpad Elo, một giáo sư vật lý mê cờ. Liên đoàn Cờ vua Thế giới dùng cách tính của ông từ năm 1970.',
            'Theo cách tính ấy, hơn đối thủ 200 Elo thì trung bình được khoảng 3 điểm trong 4 ván.',
            'Khai cuộc Tây Ban Nha, một trong những bài Thầy Minh thuộc, còn mang tên Ruy López, người viết sách cờ từ năm 1561.',
            'Trong cờ vua, tốt đi tới hàng cuối thì phải phong thành hậu, xe, tượng hoặc mã. Ở lại làm tốt là không được.',
        ],
        who: 'Bạn đã biết cách đi từng quân. Mới học thì chơi vài ván với Bé Su trước.',
        time: 'Khoảng 10–20 phút một ván. Thành tích tự lưu trên máy của bạn.',
        dare: 'Chip hạ Bé Su sau 19 nước mà còn mất cả hậu. Bạn có thắng gọn hơn Chip không?',
        share: {
            question: 'Tám đối thủ, tám kiểu đánh: bạn thắng được mấy người',
            topic: 'những kiểu chơi cờ khác nhau',
        },
        note: 'Tám đối thủ là nhân vật hư cấu. Số Elo trong game chỉ là ước lượng để so sánh ai mạnh hơn, không phải điểm Elo chính thức.',
    },
    en: {
        title: 'Chess Ladder: eight opponents, eight ways to win',
        dek: 'From Little Su at 600 to Grandpa Duc at 2000: how each one plays, how to answer, and when to use your three "Undo" moves.',
        story: [
            'Evening in the chess room, with a warm lamp on the table. I sat down in front of Little Su. "Play with me! I only just learned how the knight moves."',
            'On move three her queen took my knight. I could have taken her right back! But I was admiring the lamp and castled instead, so my own queen went as well.',
            'I fought back bit by bit and gave checkmate on move 19. Little Su smiled: "You’re so good. I’ll be more careful next time." I nodded: "So will I!"',
        ],
        steps: [
            'On the ladder, press "Play" on Little Su’s card. The others are locked: beat one to open the next.',
            'You always play White and move first. Tap a piece, then a square with a green dot.',
            'Follow the game in the "Moves" list. N is a knight, B a bishop, R a rook, Q a queen and K a king.',
            'Made a slip? Press "Undo", three times a game. When you win, each one takes off 100 points.',
            'After a win, press the "Play" button with the next name on it, "Rematch", or "Ladder" to see your record.',
            'Drag to turn the board, or press "2D board" to look straight down on it.',
        ],
        tips: [
            'Little Su (600) brings her queen out early and forgets to guard pieces. Guard yours, and when her queen stands where you can take her, take her.',
            'Uncle Tu (800) takes anything in sight. Leave no piece alone: if it is guarded, he has to give something back.',
            'Ms Lan (1000) defends firmly and Khoa (1200) loves trades. Open lines patiently against her, and trade with him only when you are ahead.',
            'Granny Nam (1400) pushes pawns to grab space. Keep some pawns in the middle and do not let hers reach the last row and become a queen.',
            'Teacher Minh (1600) opens by the book: knights, bishops, castling, the centre. Copy him and you learn how to start a game.',
            'Vy (1800) storms the king, so castle early. Grandpa Duc (2000) rarely slips: go slowly and check every move.',
        ],
        facts: [
            'Elo points are named after Arpad Elo, a physics professor who loved chess. The world chess federation has used his method since 1970.',
            'By that method, a player who is 200 Elo stronger scores about 3 points in 4 games on average.',
            'The Spanish Opening, one of those Teacher Minh knows, is also named after Ruy López, who wrote a chess book in 1561.',
            'In chess a pawn that reaches the last row must become a queen, rook, bishop or knight. It may not stay a pawn.',
        ],
        who: 'Players who know how the pieces move. If you are new, start with a few games against Little Su.',
        time: 'About 10–20 minutes a game. Your record is saved on your device.',
        dare: 'Chip needed 19 moves to beat Little Su and lost his queen on the way. Can you do it more neatly?',
        share: {
            question: 'Eight opponents, eight styles: how many can you beat',
            topic: 'different styles of chess',
        },
        note: 'The eight opponents are made up. Their Elo numbers are estimates to show who is stronger, not official ratings.',
    },
    cards: {
        zh: '八位对手，八种棋风：从 600 分的小苏到 2000 分的德爷爷，逐个了解怎么应对。',
        es: 'Ocho rivales con ocho estilos, de 600 a 2000 Elo: cómo juega cada uno y cómo responder.',
        hi: 'आठ विरोधी, आठ अंदाज़, 600 से 2000 Elo तक: कौन कैसे खेलता है और जवाब कैसे दें।',
        ar: 'ثمانية خصوم بثمانية أساليب من 600 إلى 2000 Elo: كيف يلعب كل واحد وكيف ترد عليه.',
        fr: 'Huit adversaires, huit styles, de 600 à 2000 Elo : comment chacun joue et comment lui répondre.',
        pt: 'Oito adversários, oito estilos, de 600 a 2000 Elo: como cada um joga e como responder.',
        ru: 'Восемь соперников и восемь стилей, от 600 до 2000 Elo: как играет каждый и чем ответить.',
        ja: '600から2000まで、個性の違う8人の相手。それぞれの指し方と対策を紹介。',
        ko: '600부터 2000까지 개성이 다른 여덟 상대. 각자의 스타일과 대처법을 알려 드려요.',
        it: 'Otto avversari, otto stili, da 600 a 2000 Elo: come gioca ciascuno e come rispondere.',
    },
};

export default article;
