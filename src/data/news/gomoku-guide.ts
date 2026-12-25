import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-co-caro',
    topic: 'puzzle',
    date: '2026-12-23T13:03',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/gomoku/1-block-four-1440x900.webp',
            crop: [360, 230, 460],
            vi: 'Máy có bốn dấu O liền nhau ở hàng dưới. Chip đã đặt X ở cả hai đầu, vừa kịp!',
            en: 'The computer has four O in a row at the bottom. Chip has an X at both ends, just in time!',
        },
        {
            from: 'docs/nghiep-vu/anh/gomoku/2-open-four-1440x900.webp',
            crop: [340, 110, 540],
            vi: 'Bốn dấu X ở hàng trên. Máy chặn đầu phải, đầu trái vẫn trống. Bạn sẽ đi đâu?',
            en: 'Four X in the upper row. The computer blocked the right end, but the left is open. Where would you go?',
        },
        {
            from: 'docs/nghiep-vu/anh/gomoku/3-five-in-a-row-1440x900.webp',
            crop: [310, 90, 560],
            vi: 'Năm dấu X liền nhau, thắng mức Khó ở nước thứ 14.',
            en: 'Five X in a row: a win on Hard with the 14th move.',
        },
    ],
    vi: {
        title: 'Cờ caro: chặn đúng lúc, xếp đủ năm',
        dek: 'Cách chơi cờ caro với máy, mẹo chặn ba, tạo nước đôi và thắng thật nhanh để nhiều điểm hơn. Có mức Dễ, Vừa và Khó.',
        story: [
            'Giờ ra chơi, trời mưa. Chip lật trang cuối quyển vở kẻ ô, vẽ một dấu X ngay giữa. Bạn bên cạnh vẽ một chữ O. Thế là vào ván!',
            'Chip mải nối hàng của mình, được ba dấu, vui quá chừng. Ngẩng lên thì bên kia đã có bốn chữ O xếp hàng ngay ngắn. Ối!',
            'Từ hôm đó, trước mỗi nước Chip tự hỏi một câu: "Bạn ấy sắp làm gì?" Hỏi xong mới đặt bút.',
        ],
        steps: [
            'Chọn "Dễ", "Vừa" hoặc "Khó", rồi bấm "Bắt đầu". Bạn cầm dấu X và đi trước.',
            'Chạm một ô trống để đặt X. Máy đáp lại bằng một dấu O.',
            'Xếp đủ 5 dấu X liền nhau theo hàng ngang, dọc hoặc chéo là thắng.',
            'Máy cũng xếp 5 dấu O như bạn, nên vừa nối hàng mình vừa canh hàng của máy.',
            'Thắng càng ít nước càng nhiều điểm: mức Khó được 3.000 điểm, cộng 20 điểm cho mỗi nước dưới 60.',
        ],
        tips: [
            'Đặt dấu đầu tiên gần giữa bàn. Ở đó có đủ chỗ để nối về mọi phía.',
            'Máy có 3 dấu liền nhau, trống cả hai đầu? Chặn ngay một đầu. Để thành 4 dấu trống hai đầu thì chặn không kịp nữa.',
            'Nước đôi là vũ khí mạnh nhất: một dấu X tạo ra hai hàng cùng doạ thắng. Máy chỉ chặn được một.',
            'Tìm ô "một công đôi việc", vừa chặn hàng của máy vừa nối thêm hàng của mình.',
            'Đang có 4 dấu và một đầu trống thì đi luôn vào đó. Đủ 5 là thắng, khỏi cần chặn ai nữa.',
        ],
        facts: [
            'Tên "ca rô" chỉ hình ô vuông, như trên giấy kẻ ô học sinh hay dùng để chơi.',
            'Ở Nhật có trò rất giống, tên là gomoku. "Go" trong tên ấy nghĩa là số năm.',
            'Năm 1993, nhóm của Victor Allis dùng máy tính để chỉ ra: trên bàn 15×15 luật tự do, người đi trước luôn có cách thắng, nếu không đi sai nước nào.',
            'Nhiều nơi chơi luật "chặn hai đầu": năm dấu mà bị chặn cả hai đầu thì chưa thắng. Trong game này, đủ năm dấu liền là thắng, bị chặn hai đầu cũng tính.',
        ],
        who: 'Từ bạn nhỏ mới biết kẻ ô tới người lớn nhớ thời đi học.',
        time: 'Khoảng 2–5 phút một ván. Hợp với lúc nghỉ giữa giờ.',
        dare: 'Chip thắng mức Khó sau 14 nước. Bạn cần mấy nước?',
        share: {
            question: 'Máy có ba dấu liền nhau, bạn chặn đầu nào',
            topic: 'cách nhìn trước nước đi của người khác',
        },
        note: 'Màn hình rộng thì bàn cờ có 15×15 ô. Trên điện thoại, số ô thay đổi theo màn hình để ô đủ to cho ngón tay.',
    },
    en: {
        title: 'Gomoku: block in time, line up five X',
        dek: 'How to play five in a row against the computer: block threes, build double threats and win fast for more points. Easy, Medium and Hard.',
        story: [
            'It was raining at break time. I opened the last page of my squared notebook and drew an X in the middle. My friend drew an O. Game on!',
            'I was so busy with my own line. Three in a row, how lovely! Then I looked up and saw four O standing neatly side by side. Oops!',
            'Since that day I ask myself one question before every move: "What is my friend about to do?" Only then do I pick up the pencil.',
        ],
        steps: [
            'Pick "Easy", "Medium" or "Hard" and press "Start". You are X and you go first.',
            'Tap an empty square to place an X. The computer answers with an O.',
            'Get 5 X in a row across, down or diagonally and you win.',
            'The computer is after five O as well, so build your line and keep an eye on the other one.',
            'Fewer moves mean more points: Hard gives 3,000 points, plus 20 for every move under 60.',
        ],
        tips: [
            'Put your first X near the middle. There is room to grow in every direction.',
            'Three O in a row with both ends open? Block one end now. Once it is four with both ends open, blocking comes too late.',
            'A double threat is the strongest weapon: one X that makes two lines ready to win. The computer can only block one.',
            'Look for squares that do two jobs, blocking the computer and adding to your own line.',
            'If you have four and one end is open, go there right away. Five wins, so there is nothing left to block.',
        ],
        facts: [
            'The Vietnamese name, "ca rô", means a pattern of squares, like the squared paper pupils often play on.',
            'Gomoku is the Japanese name of a very similar game. The "go" in it means five.',
            'In 1993 Victor Allis and his team used a computer to show that on a 15×15 board with free rules, the first player can always win by never making a mistake.',
            'Many people in Vietnam play that five with both ends blocked does not win. In this game five in a row always wins, blocked or not.',
        ],
        who: 'Everyone from children who have just learned to draw squares to grown-ups who miss their school days.',
        time: 'About 2–5 minutes a round. Good for a short break.',
        dare: 'Chip won on Hard in 14 moves. How many do you need?',
        share: {
            question: 'The computer has three in a row: which end do you block',
            topic: 'how to see the other side’s next move',
        },
        note: 'On a big screen the board has 15×15 squares. On a phone the number changes with the screen, so the squares stay big enough for a finger.',
    },
    cards: {
        zh: '和电脑下五子棋：及时挡住三连，做出双重威胁，步数越少得分越高。',
        es: 'Cinco en línea contra el ordenador: bloquea a tiempo, crea dobles amenazas y gana en pocas jugadas.',
        hi: 'कंप्यूटर के साथ पाँच की कतार: सही समय पर रोकें, दोहरी चाल बनाएँ और कम चालों में जीतें।',
        ar: 'خمسة على خط واحد ضد الحاسوب: امنع في الوقت المناسب واصنع تهديدًا مزدوجًا وافز بنقلات أقل.',
        fr: 'Cinq à la suite contre l’ordinateur : bloque à temps, crée une double menace et gagne en peu de coups.',
        pt: 'Cinco em linha contra o computador: bloqueie na hora certa, crie ameaças duplas e vença em poucas jogadas.',
        ru: 'Пять в ряд против компьютера: вовремя блокируйте, создавайте двойную угрозу и побеждайте за меньшее число ходов.',
        ja: 'コンピューターと五目並べ。三つ並びを止め、二つの狙いを同時に作り、少ない手数で勝とう。',
        ko: '컴퓨터와 두는 오목. 제때 막고 이중 위협을 만들어 적은 수로 이겨 보세요.',
        it: 'Cinque in fila contro il computer: blocca in tempo, crea doppie minacce e vinci in poche mosse.',
    },
};

export default article;
