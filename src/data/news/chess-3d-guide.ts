import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-co-vua-3d',
    topic: 'puzzle',
    date: '2026-12-23T13:02',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/chess-3d/1-pick-piece-1440x900.webp',
            crop: [170, 68, 795],
            vi: 'Chạm quân hậu: mỗi chấm xanh là một ô hậu có thể đi tới.',
            en: 'Tap the queen: every green dot is a square she can go to.',
        },
        {
            from: 'docs/nghiep-vu/anh/chess-3d/2-capture-1440x900.webp',
            crop: [290, 170, 600],
            vi: 'Đổi tốt ở giữa bàn. Quân bị ăn vỡ thành những mảnh đá nhỏ.',
            en: 'Trading pawns in the middle. The captured piece breaks into little stone chips.',
        },
        {
            from: 'docs/nghiep-vu/anh/chess-3d/3-checkmate-1440x900.webp',
            crop: [165, 70, 830],
            vi: 'Chiếu hết ở nước 16, mức Dễ. Hậu và tượng trắng đứng cạnh nhau, vua đen bên mép bàn hết đường đi.',
            en: 'Checkmate on move 16, on Easy. The white queen and bishop stand together, and the black king at the edge has nowhere to go.',
        },
    ],
    vi: {
        title: 'Cờ vua 3D: bàn cờ đá dưới trời sao cho người mới',
        dek: 'Cách chơi cờ vua 3D với máy, cách mở ván cho vững và mẹo để khỏi hoà tiếc. Có bàn 2D cho máy yếu.',
        story: [
            'Tối nay trời nhiều sao, Chip bày bàn cờ đá ra ngắm. Quân nào cũng bóng loáng, Chip chỉ muốn sờ thử cái bờm của con mã.',
            'Rồi Chip chơi mức Khó. Đang hơn quân hẳn hoi, Chip cho con mã nhảy qua nhảy lại chiếu vua. Chiếu, chiếu, lại chiếu, oai chưa!',
            'Bỗng bàn cờ báo "Hoà". Một thế cờ lặp lại ba lần là hoà mà! Chip ôm đuôi ngồi tiếc, rồi bật cười và bày lại ván mới.',
        ],
        steps: [
            'Chọn "Dễ", "Vừa" hoặc "Khó" rồi bấm "Bắt đầu". Bạn cầm quân trắng và đi trước.',
            'Chạm một quân trắng. Những ô có chấm xanh là nơi quân ấy đi được. Chạm một ô để đi.',
            'Muốn nhập thành thì chạm vua, rồi chạm ô cách vua hai ô về phía xe. Xe tự nhảy qua.',
            'Kéo trên bàn để xoay và ngắm. Muốn nhìn thẳng từ trên xuống thì bấm "Bàn 2D".',
            'Tốt đi tới hàng cuối thì chọn quân muốn phong. Thường chọn hậu là mạnh nhất.',
            'Chiếu hết vua đen là thắng. Càng ít nước, điểm càng cao.',
        ],
        tips: [
            'Mở màn bằng tốt trước vua hoặc trước hậu, đi hai ô ra giữa. Đường ra của tượng và hậu mở theo.',
            'Đưa mã và tượng ra trước, nhập thành sớm, rồi hẵng tấn công. Hậu ra một mình quá sớm dễ bị đuổi.',
            'Trước mỗi nước, hỏi một câu: "Ô này có quân nào của máy ăn được không?" Câu này cứu được nhiều quân nhất.',
            'Nhớ giá quân để đổi cho lời: tốt 1, mã 3, tượng 3, xe 5, hậu 9. Số vàng cạnh các quân đã ăn cho biết ai đang hơn.',
            'Đang hơn quân thì đừng đi qua đi lại. Một thế cờ lặp ba lần là hoà, Chip bị rồi đó!',
            'Một quân cao đứng che mất ô phía sau? Xoay bàn một chút, hoặc đổi sang "Bàn 2D" rồi chạm.',
        ],
        facts: [
            'Nước đầu tiên của quân trắng có đúng 20 cách: 16 cách đi tốt và 4 cách đi mã.',
            'Bộ quân cờ đảo Lewis được làm từ thế kỷ 12, phần lớn bằng ngà hải mã. Người ta tìm thấy chúng ở Scotland khoảng năm 1831.',
            'Năm 1950, nhà toán học Claude Shannon ước tính số ván cờ có thể xảy ra vào khoảng số 1 với 120 số 0 theo sau.',
            'Nhập thành là nước duy nhất trong cờ vua mà một bên được đi hai quân của mình cùng lúc.',
        ],
        who: 'Người mới học cờ và ai thích ngắm quân cờ 3D. Mức Khó dành cho bạn đã quen nhìn trước vài nước.',
        time: 'Khoảng 10–20 phút một ván.',
        dare: 'Chip chiếu hết mức Dễ sau 16 nước, còn mức Khó mới hoà. Bạn thắng mức Khó giúp Chip nhé?',
        share: {
            question: 'Đang hơn quân mà vẫn hoà, bạn có biết vì sao không',
            topic: 'cách mở ván cờ vua',
        },
    },
    en: {
        title: 'Chess 3D: a stone board under the stars for beginners',
        dek: 'How to play 3D chess against the computer, what to do in the opening and how not to spoil a win. A 2D board for slower devices.',
        story: [
            'The sky was full of stars tonight, so I set out my stone chess board. Every piece shone, and I only wanted to pat the knight’s mane.',
            'Then I played on Hard. I was clearly ahead, and my knight hopped to and fro giving check. Check, check, check again, so grand!',
            'Suddenly the board said "Draw". The same position three times is a draw! I hugged my tail and sighed, then laughed and set up a new game.',
        ],
        steps: [
            'Pick "Easy", "Medium" or "Hard" and press "Start". You play White and move first.',
            'Tap a white piece. Squares with a green dot are where it can go. Tap one to move.',
            'To castle, tap the king, then the square two steps towards the rook. The rook jumps over by itself.',
            'Drag on the board to turn it and look around. For a view straight from above, press "2D board".',
            'When a pawn reaches the last row, choose what it becomes. A queen is usually the strongest.',
            'Checkmate the black king to win. Fewer moves score more.',
        ],
        tips: [
            'Start with the pawn in front of the king or the queen, two squares into the middle. It opens the way for a bishop and the queen.',
            'Bring out knights and bishops, castle early, and only then attack. A queen out alone too soon gets chased around.',
            'Before every move ask: "Can the computer take me on this square?" No other question saves more pieces.',
            'Know what pieces are worth when you trade: pawn 1, knight 3, bishop 3, rook 5, queen 9. The gold number beside the captured pieces shows who is ahead.',
            'When you are ahead, do not shuffle back and forth. The same position three times is a draw, and it happened to Chip!',
            'Is a tall piece hiding the square behind it? Turn the board a little, or switch to the "2D board" and tap there.',
        ],
        facts: [
            'White has exactly 20 possible first moves: 16 with pawns and 4 with knights.',
            'The Lewis chessmen were made in the 12th century, most of them from walrus ivory. They were found in Scotland around 1831.',
            'In 1950 the mathematician Claude Shannon estimated the number of possible chess games at about 1 followed by 120 zeros.',
            'Castling is the only move in chess in which one side moves two of its own pieces at once.',
        ],
        who: 'Beginners, and anyone who likes looking at 3D pieces. Hard is for players used to thinking a few moves ahead.',
        time: 'About 10–20 minutes a game.',
        dare: 'Chip gave checkmate on Easy in 16 moves but only drew on Hard. Will you win on Hard for him?',
        share: {
            question: 'You are ahead in pieces and still draw: do you know why',
            topic: 'how to open a game of chess',
        },
    },
    cards: {
        zh: '星空下的 3D 石头棋盘：新手开局怎么走，怎样避免把赢棋下成和棋。',
        es: 'Un tablero de piedra en 3D bajo las estrellas: cómo empezar la partida y no dejar escapar la victoria.',
        hi: 'तारों के नीचे 3D पत्थर की शतरंज: शुरुआत कैसे करें और जीती बाज़ी को ड्रॉ होने से कैसे बचाएँ।',
        ar: 'رقعة شطرنج حجرية ثلاثية الأبعاد تحت النجوم: كيف تبدأ وكيف لا يضيع الفوز بالتعادل.',
        fr: 'Un échiquier de pierre en 3D sous les étoiles : bien débuter la partie et ne pas gâcher une victoire.',
        pt: 'Um tabuleiro de pedra em 3D sob as estrelas: como abrir a partida e não deixar a vitória virar empate.',
        ru: 'Каменная 3D-доска под звёздами: как начать партию и не упустить победу из-за ничьей.',
        ja: '星空の下の3D石のチェス盤。序盤の進め方と、勝ちを引き分けにしないコツ。',
        ko: '별빛 아래 3D 돌 체스판. 초반 두는 법과 이긴 판을 무승부로 만들지 않는 요령.',
        it: 'Una scacchiera di pietra in 3D sotto le stelle: come iniziare e non sprecare una vittoria.',
    },
};

export default article;
