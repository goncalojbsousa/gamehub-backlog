import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-xay-thap',
    topic: 'arcade',
    date: '2026-12-23T14:02',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/tower-stack/2-perfect-1440x900.webp',
            crop: [330, 260, 620],
            vi: 'Đặt khít là "Hoàn hảo!", tầng nhà có viền vàng.',
            en: 'A snug fit is Perfect! and the floor gets a golden edge.',
        },
        {
            from: 'docs/nghiep-vu/anh/tower-stack/3-streak-1440x900.webp',
            crop: [370, 180, 700],
            vi: 'Bốn tầng hoàn hảo liên tiếp, tháp đã lên tới tầng 9.',
            en: 'Four perfect floors in a row, and the tower is nine floors high.',
        },
        {
            from: 'docs/nghiep-vu/anh/tower-stack/4-off-centre-1440x900.webp',
            crop: [500, 280, 600],
            vi: 'Tầng vàng đặt lệch gần nửa khối mà vẫn đứng được. Lệch quá nửa là đổ.',
            en: 'The yellow floor sits almost half a block off and still stands. Past half, it falls.',
        },
    ],
    vi: {
        title: 'Xây tháp: thả đúng lúc, chồng nhà lên tận trời',
        dek: 'Một chạm là thả một tầng nhà. Mẹo canh cần cẩu đung đưa, xếp cho khít và giữ tháp đứng thật cao cùng Chip.',
        story: [
            'Chip được giao lái cần cẩu một buổi. Việc nghe dễ lắm: thả từng tầng nhà xuống, tầng nọ chồng lên tầng kia.',
            'Tầng một, ngon lành. Tầng hai, hơi lệch. Tầng ba thì Chip mải vẫy tay với bạn chim bay ngang... rầm!',
            'Bác thợ xây bảo: "Đừng đuổi theo cái móc. Chờ nó quay lại với mình." Chip thử chờ một nhịp, và tầng nhà rơi khít như in.',
        ],
        steps: [
            'Bấm "Bắt đầu". Cần cẩu treo sẵn một tầng nhà.',
            'Chạm vào màn hình, hoặc bấm phím Space, để thả tầng nhà xuống.',
            'Từ tầng hai, cần cẩu đung đưa. Chờ tầng nhà ở ngay trên tháp rồi hãy thả.',
            'Đặt gần như khít thì hiện "Hoàn hảo!". Đặt liên tiếp thì số ở ô "Hoàn hảo" tăng dần.',
            'Tầng rơi ra ngoài là mất một trái tim. Mất ba trái tim là hết lượt, và điểm là số tầng.',
        ],
        tips: [
            'Tầng đầu tiên treo yên ở giữa, không đung đưa. Cứ thả luôn, không cần canh.',
            'Tầng nhà rơi thẳng xuống. Nhìn hai mép: mép tầng đang treo thẳng với mép tầng dưới thì thả.',
            'Ở hai đầu, cần cẩu chậm lại rồi mới quay về. Lỡ nhịp thì chờ vòng sau, không ai giục cả.',
            'Chỉ tầng trên cùng là quan trọng. Lỡ đặt lệch thì canh theo tầng lệch đó, đừng canh theo chân tháp.',
            'Từ tầng 5 tháp bắt đầu lắc nhẹ, từ tầng 10 cần cẩu đưa rộng hơn. Lúc đó cần chắc hơn là cần khít.',
        ],
        facts: [
            'Vật treo trên dây đung đưa nhanh nhất khi đi qua chính giữa, và dừng lại một thoáng ở hai đầu.',
            'Ngoài đời, một vật rời khỏi dây đang đung đưa sẽ còn bay tiếp theo hướng cũ. Trong game nó rơi thẳng cho dễ canh.',
            'Một khối đặt trên khối khác sẽ đổ khi trọng tâm của nó ra khỏi mép đỡ. Với khối đều, đó là lúc lệch quá nửa.',
            'Nhà chọc trời thật cũng lắc nhẹ khi có gió. Có toà nhà treo một quả nặng hàng trăm tấn gần đỉnh để bớt lắc.',
        ],
        who: 'Ai cũng chơi được, chỉ cần một ngón tay. Hợp lúc chờ xe hay giữa hai việc.',
        time: 'Khoảng 1–3 phút một lượt.',
        dare: 'Chip từng có mười tầng hoàn hảo liên tiếp. Bạn được mấy tầng?',
        share: {
            question: 'Bạn xếp được mấy tầng nhà trước khi tháp đổ',
        },
    },
    en: {
        title: 'Tower Stack: drop at the right moment, build to the sky',
        dek: 'One tap drops one floor. Tips for reading the swinging crane, stacking floors neatly and building a really tall tower.',
        story: [
            'They let me drive the crane for a morning. It sounded easy: lower the floors, one on top of the other.',
            'Floor one, perfect. Floor two, a bit off. On floor three I was waving to a bird flying by... crash!',
            'The old builder said: "Do not chase the hook. Wait for it to come back to you." I waited one beat, and the floor landed just right.',
        ],
        steps: [
            'Press Start. A floor is already hanging from the crane.',
            'Tap the screen, or press Space, to drop it.',
            'From the second floor on, the crane swings. Wait until the floor is right above the tower, then drop.',
            'An almost exact fit shows Perfect! Do it again and again, and the number under Perfect goes up.',
            'A floor that falls off costs one heart. Lose three and the round is over. Your score is the number of floors.',
        ],
        tips: [
            'The first floor hangs still in the middle. Just drop it, no timing needed.',
            'Floors fall straight down. Watch the edges: when the hanging edge lines up with the one below, let go.',
            'The crane slows down at both ends before it comes back. Missed the beat? Wait for the next one, nobody is rushing you.',
            'Only the top floor matters. If you placed one off centre, aim for that one, not for the foot of the tower.',
            'From floor 5 the tower sways a little, and from floor 10 the crane swings wider. Then safe is better than perfect.',
        ],
        facts: [
            'Something hanging on a rope swings fastest through the middle and stops for an instant at each end.',
            'In real life, an object let go in mid-swing keeps moving the way it was going. In the game it drops straight, to make aiming easier.',
            'A block on top of another tips over when its centre of mass passes the edge. For an even block, that is past half.',
            'Real skyscrapers sway a little in the wind too. Some have a weight of hundreds of tonnes hanging near the top to calm them.',
        ],
        who: 'Everybody: one finger is all you need. Good while waiting for the bus or between two chores.',
        time: 'About 1–3 minutes a round.',
        dare: 'Chip once had ten perfect floors in a row. How many can you get?',
        share: {
            question: 'How many floors can you stack before the tower falls',
        },
    },
    cards: {
        zh: '点一下放下一层楼。看准吊车摆动的时机，把楼叠得又齐又高。',
        es: 'Un toque suelta un piso. Lee el vaivén de la grúa y levanta la torre más alta y recta.',
        hi: 'एक टैप से एक मंज़िल गिराएँ। झूलती क्रेन का सही समय पहचानें और ऊँची मीनार बनाएँ।',
        ar: 'لمسة واحدة تُنزل طابقًا. راقب تأرجح الرافعة وابنِ أعلى برج مستقيم.',
        fr: 'Un toucher dépose un étage. Observe le balancement de la grue et monte la tour bien droit.',
        pt: 'Um toque solta um andar. Observe o balanço do guindaste e erga uma torre alta e reta.',
        ru: 'Одно касание — один этаж. Ловите момент, пока кран качается, и стройте высокую ровную башню.',
        ja: 'タップで1階ぶん落とす。ゆれるクレーンのタイミングを見て、高くまっすぐ積もう。',
        ko: '한 번 탭하면 한 층이 내려와요. 흔들리는 크레인의 때를 맞춰 높고 곧은 탑을 쌓아요.',
        it: 'Un tocco lascia cadere un piano. Osserva l’oscillazione della gru e costruisci una torre alta e dritta.',
    },
};

export default article;
