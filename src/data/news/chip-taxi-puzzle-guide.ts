import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-chip-taxi-puzzle',
    topic: 'puzzle',
    date: '2026-12-23T13:20',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/chip-taxi-puzzle/guide-1-level-1-3d-1440x900.webp',
            crop: [90, 0, 900],
            vi: 'Màn 1 trên bàn 3D: xe hồng chắn đường, đẩy nó đi là taxi ra cổng.',
            en: 'Level 1 on the 3D board: the pink car is in the way. Move it and the taxi is out.',
        },
        {
            from: 'docs/nghiep-vu/anh/chip-taxi-puzzle/guide-2-hint-1440x900.webp',
            crop: [170, 90, 760],
            vi: 'Bấm "Gợi ý": xe có viền vàng trượt tới chỗ nét đứt.',
            en: 'Press "Hint": the car with the gold outline slides to the dashed spot.',
        },
        {
            from: 'docs/nghiep-vu/anh/chip-taxi-puzzle/guide-3-level-11-1440x900.webp',
            crop: [170, 90, 760],
            vi: 'Giữa màn 11, bàn 2D: taxi đã lên được nửa đường, còn xe hồng đứng ngay trước mũi.',
            en: 'Halfway through level 11 on the 2D board: the taxi is on its way, with a pink car right in front.',
        },
    ],
    vi: {
        title: 'Chip Taxi Xếp Xe: nhích từng xe, mở đường ra cổng',
        dek: 'Bãi đỗ chật kín, taxi của Chip kẹt ở trong. Mẹo tìm xe chắn đường và ra cổng với ít nước nhất, đủ ba sao.',
        story: [
            'Chip đỗ taxi, vào mua ổ bánh mì. Quay ra... ủa, xe nào xe nấy đứng sát rạt, hết đường ra!',
            'Chip đẩy xe hồng lên, đẩy xe xanh qua, rồi lại phải kéo xe hồng về. Bánh mì nguội mất tiêu.',
            'Tới màn 4 Chip mới ngộ ra: muốn đi tới, có khi phải lùi taxi lại một ô trước đã.',
        ],
        steps: [
            'Kéo một chiếc xe để nó trượt. Xe ngang chỉ đi ngang, xe dọc chỉ đi dọc.',
            'Dọn đường cho taxi vàng của Chip ở hàng thứ ba, rồi kéo taxi ra cổng bên phải.',
            'Nhìn ô "Nước đi": số "tối thiểu" là ít nước nhất có thể. Bằng đúng số đó thì được ba sao.',
            'Bấm "Đi lùi" để trả lại nước vừa đi, "Làm lại" để về đầu màn.',
            'Bí quá thì bấm "Gợi ý". Gợi ý không giới hạn, nhưng màn đó nhiều nhất là hai sao.',
            'Bấm "3D" hoặc "2D" để đổi kiểu bàn bạn thích.',
        ],
        tips: [
            'Nghĩ ngược từ cổng: xe nào đang chắn taxi? Xe đó cần chỗ trống nào? Ai đang chiếm chỗ ấy?',
            'Trượt một xe đi mấy ô cũng chỉ là một nước. Đi một mạch tới nơi thì lợi hơn.',
            'Vuốt nhanh thì xe chạy tới hết đường. Muốn dừng đúng ô, hãy kéo chậm rồi mới thả tay.',
            'Đừng ngại lùi taxi. Ở màn 4, Chip lùi một ô trước rồi mới ra cổng, vẫn đủ ba sao.',
            'Kẹt một màn thì chơi màn khác. Xong một màn là mở trước thêm ba màn nữa.',
        ],
        facts: [
            'Cả 40 màn đều được máy tính giải thử để tìm số nước ít nhất. Màn 1 cần 2 nước, màn 40 cần tới 48 nước.',
            'Để tìm đường ngắn nhất, máy thử mọi cách đi 1 nước, rồi 2 nước, 3 nước... tới khi taxi ra cổng.',
            'Màn khó nhất, máy giải trong khoảng một phần mười giây. Người thì cứ từ từ, vui hơn nhiều!',
        ],
        who: 'Cả nhà. Vài màn đầu hợp với bạn nhỏ, chặng Sân bay thì bố mẹ cũng phải gãi đầu.',
        time: 'Khoảng 1–3 phút một màn, có 40 màn. Game nhớ sao của bạn trên máy.',
        dare: 'Màn 11, Chip ra cổng trong 12 nước, ít nhất có thể rồi. Bạn thử xem có bằng Chip không?',
        share: {
            question: 'Bãi đỗ chật kín, bạn đưa taxi ra cổng trong mấy nước',
            topic: 'cách nghĩ ngược từ đích',
        },
    },
    en: {
        title: 'Chip Taxi Puzzle: nudge the cars, clear the way out',
        dek: 'The car park is packed and Chip’s taxi is stuck inside. Tips for finding the blocker and leaving in the fewest moves.',
        story: [
            'I parked the taxi and went to buy a sandwich. When I came back... oh! Cars bumper to bumper, no way out!',
            'I pushed the pink car up, the green one over, and then had to bring the pink one back. My sandwich went cold.',
            'At level 4 it finally clicked: to go forward, sometimes the taxi has to back up one square first.',
        ],
        steps: [
            'Drag a car to slide it. Sideways cars only go sideways, upright cars only go up and down.',
            'Clear the third row for Chip’s yellow taxi, then drag the taxi out through the gate on the right.',
            'Look at the move counter: it shows the fewest moves possible. Match that number for three stars.',
            'Press "Undo" to take back a move, "Restart" to begin the level again.',
            'Really stuck? Press "Hint". Hints are unlimited, but that level then gives two stars at most.',
            'Press "3D" or "2D" to switch to the board you like.',
        ],
        tips: [
            'Think backwards from the gate: which car blocks the taxi? What space does it need? Who is standing there?',
            'Sliding a car over several squares is still one move. Going all the way at once is better.',
            'A quick flick sends the car to the end of its lane. To stop on a certain square, drag slowly and then let go.',
            'Do not be shy about backing up. In level 4 I moved back one square first, then drove out, still with three stars.',
            'Stuck on one level? Play another. Each level you finish opens the next three.',
        ],
        facts: [
            'A computer solved all 40 levels to find the fewest moves. Level 1 needs 2 moves, level 40 needs 48.',
            'To find the shortest way, it tries everything with 1 move, then 2 moves, then 3... until the taxi is out.',
            'The hardest level takes it about a tenth of a second. We people can take our time, it is much more fun!',
        ],
        who: 'The whole family. The first levels suit young children, the airport ones make parents scratch their heads.',
        time: 'About 1–3 minutes a level, 40 levels. The game remembers your stars on your device.',
        dare: 'I got out of level 11 in 12 moves, the fewest possible. Can you match me?',
        share: {
            question: 'The car park is packed: how many moves to get the taxi out',
            topic: 'how to think backwards from the goal',
        },
    },
    cards: {
        zh: '停车场挤满了车！滑动车辆，用最少的步数让 Chip 的出租车开出大门。',
        es: 'El aparcamiento está lleno. Desliza los coches y saca el taxi de Chip con los menos movimientos posibles.',
        hi: 'पार्किंग भरी हुई है! गाड़ियाँ खिसकाएँ और सबसे कम चालों में Chip की टैक्सी बाहर निकालें।',
        ar: 'الموقف ممتلئ! حرّك السيارات وأخرج تاكسي Chip من البوابة بأقل عدد من الحركات.',
        fr: 'Le parking est plein ! Fais glisser les voitures et sors le taxi de Chip en un minimum de coups.',
        pt: 'O estacionamento está lotado! Deslize os carros e tire o táxi de Chip com o mínimo de movimentos.',
        ru: 'Парковка забита! Двигайте машины и выведите такси Chip за наименьшее число ходов.',
        ja: '駐車場がぎゅうぎゅう！車をすべらせて、Chipのタクシーを最短手数で出口へ。',
        ko: '주차장이 꽉 찼어요! 차를 밀어 Chip의 택시를 가장 적은 수로 내보내세요.',
        it: 'Il parcheggio è pieno! Fai scorrere le auto e porta fuori il taxi di Chip con meno mosse possibili.',
    },
};

export default article;
