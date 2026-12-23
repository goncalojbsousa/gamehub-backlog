import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-cell-patrol',
    topic: 'body',
    date: '2026-12-23T10:12',
    twoPlayers: true,
    chipOnCover: 'left',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/cell-patrol/3-boss-5-tricks-1440x900.webp',
            crop: [340, 0, 900],
            vi: 'Cục Đủ Trò: thẻ sao, mặt nạ, phanh và thẻ trái tim cùng lúc. Bóng chữ Z là bóng ru ngủ, né nhé.',
            en: 'The Lump of All Tricks: star cards, masks, brakes and heart cards at once. The Z bubbles make you sleepy, so dodge.',
        },
        {
            from: 'docs/nghiep-vu/anh/cell-patrol/4-antibodies-1440x900.webp',
            crop: [420, 0, 900],
            vi: 'Vừa dán kháng thể: các tế bào lạ đội những chữ Y xanh, tế bào NK bay tới.',
            en: 'Antibodies just attached: the strange cells wear green Ys, and NK cells fly in.',
        },
        {
            from: 'docs/nghiep-vu/anh/cell-patrol/guide-sweep-1440x900.webp',
            crop: [330, 0, 900],
            vi: 'Dọn xong một khối. Tế bào khoẻ mang thẻ trái tim vẫn ở lại, còn bạn hứng nốt mảnh vụn.',
            en: 'One lump cleared. The healthy cells with heart cards stay, and you catch the last crumbs.',
        },
    ],
    vi: {
        title: 'Chip Tuần Tra Tế Bào: đọc thẻ, chọn đúng bạn, dọn năm khối tế bào lạ',
        dek: 'Có khối giấu thẻ, có khối giơ phanh, có khối biết phân thân. Cử tế bào T hay tế bào NK? Chip chỉ cách nhìn ra ngay.',
        story: [
            'Chip từng nghĩ đi tuần là chỉ việc chạy vòng vòng. Rồi Chip gặp Cục Đeo Mặt Nạ. Nó giấu thẻ đi, thế là tế bào T bay ngang qua mà chẳng nhận ra ai.',
            'May có tế bào NK. Bạn này lại để ý đúng những ai không chịu đưa thẻ!',
            'Từ đó Chip hiểu: ở đây không cần bắn nhanh. Cần nhìn kỹ rồi cử đúng bạn.',
        ],
        steps: [
            'Chọn khối rồi bấm "Chơi". Kéo ngón tay để đi, hoặc dùng chuột, W A S D, phím mũi tên. Bạn là đại thực bào ở nửa dưới màn hình.',
            'Ăn virus trôi qua để gọi thêm bạch cầu. Đội sẽ tự bay tới tế bào mà nó nhận ra.',
            'Chạm nhanh (hoặc bấm Space) để đổi giữa tế bào T và tế bào NK.',
            'Thẻ xanh dương có ngôi sao: cử tế bào T. Giấu thẻ sau mặt nạ: cử tế bào NK. Thẻ trái tim là tế bào khoẻ, cả đội để yên.',
            'Gặp bạn giơ phanh thì bấm nút chữ Y (phím E) để dán kháng thể, rồi cử NK.',
            'Né bóng ru ngủ. Trúng sáu lần là đội đi nghỉ, lượt kết thúc.',
        ],
        tips: [
            'Đừng dán kháng thể ngay khi nút sáng. Đợi lúc có nhiều bạn giơ phanh, vì trong 7 giây đó tế bào NK nhận ra mọi tế bào lạ.',
            'Hứng mảnh vụn rơi xuống: vừa có điểm vừa nạp lại kháng thể.',
            'Khi khối còn hai phần ba và một phần ba, nó đổi chiêu và bóng ru ngủ trên sân tan hết. Đó là lúc đẹp nhất để đi ăn virus.',
            'Trúng liên tục thì điểm nhân tới 5 lần. Đứng lâu để chờ virus không thêm được bao nhiêu điểm đâu.',
        ],
        facts: [
            'Tế bào T CD8+ đọc những mảnh protein nhỏ bày trên phân tử MHC-I. Gặp mảnh lạ thì nó áp sát.',
            'Tế bào NK dễ nhận ra tế bào thiếu MHC-I hơn. Nó còn nắm được phần chân của kháng thể.',
            'Kháng thể là protein hình chữ Y, bám lên tế bào như một chiếc nhãn.',
            'Sổ tay khoa học trong game kể thêm: hệ miễn dịch dọn được nhiều tế bào lạ, nhưng ngoài đời có những tế bào lạ vẫn trốn được. Vì vậy các nhà khoa học vẫn đang tìm hiểu.',
        ],
        who: 'Bạn thích game né bóng và đánh khối lớn. Hai người chơi cùng một máy được, mỗi người giữ một loại bạch cầu.',
        time: 'Mỗi lượt vài phút. Tới khối nào rồi thì lần sau bắt đầu từ khối đó được.',
        dare: 'Năm khối tế bào lạ, mỗi khối ba chiêu. Chip dọn rồi, tới lượt bạn!',
        share: {
            question: 'Tế bào lạ giấu thẻ đi, bạn cử tế bào T hay tế bào NK',
            topic: 'tế bào T và tế bào NK',
            subject: 'Khoa học tự nhiên',
        },
        note: 'Game là kiến thức phổ thông, không phải lời khuyên y tế.',
    },
    en: {
        title: 'Chip and the Cell Patrol: read the card, send the right friend',
        dek: 'One lump hides its cards, one holds a brake, one splits in two. T cells or NK cells? Here is how to tell at a glance.',
        story: [
            'I thought patrol meant running in circles. Then I met the Masked Lump. It hid its cards, and my T cells flew right past it.',
            'Luckily I had NK cells. They notice exactly the ones that show no card!',
            'So you do not need to be the fastest here. Look closely, then send the right friend.',
        ],
        steps: [
            'Pick a lump and press Play. Drag to move, or use the mouse, W A S D or the arrow keys. You are the macrophage in the lower half.',
            'Eat the viruses drifting by to call more white cells. They fly to the cells they recognise.',
            'Tap quickly (or press Space) to switch between T cells and NK cells.',
            'Blue card with a star: send T cells. Card hidden behind a mask: send NK cells. A heart card is a healthy cell, and the team leaves it alone.',
            'Someone holds a brake? Press the Y button (E) to attach antibodies, then send NK cells.',
            'Dodge the sleepy bubbles. After six hits the team goes to rest and the round ends.',
        ],
        tips: [
            'Do not use antibodies the moment the button lights up. Wait for a crowd of brakes: for 7 seconds NK cells recognise every strange cell.',
            'Catch the falling crumbs: they give points and refill your antibodies.',
            'At two thirds and one third a lump changes its trick and every sleepy bubble on the field disappears. Best time to go and eat viruses.',
            'Hits in a row multiply your points up to 5 times. Waiting around for viruses adds little.',
        ],
        facts: [
            'CD8+ T cells read small protein pieces shown on MHC-I molecules. When a piece is foreign, they move in close.',
            'NK cells find cells that lack MHC-I more easily. They can also hold the stem of an antibody.',
            'An antibody is a Y-shaped protein that sticks to a cell like a label.',
            'The science notebook in the game adds: the immune system clears many strange cells, but in real life some strange cells still escape it. That is why scientists keep studying it.',
        ],
        who: 'Players who like dodging and big multi-stage opponents. Two can play on one device, each with one kind of white cell.',
        time: 'A few minutes a round. Next time you can start from any lump you have reached.',
        dare: 'Five lumps, three tricks each. Chip cleared them. Your turn!',
        share: {
            question: 'A strange cell hides its card: do you send a T cell or an NK cell',
            topic: 'T cells and NK cells',
            subject: 'science',
        },
        note: 'The game shares general knowledge. It is not medical advice.',
    },
    cards: {
        zh: '看清标签，派出对的伙伴：T 细胞还是 NK 细胞？',
        es: 'Mira la etiqueta y envía al compañero adecuado: ¿células T o células NK?',
        hi: 'टैग देखें और सही साथी भेजें: T कोशिका या NK कोशिका?',
        ar: 'انظر إلى البطاقة وأرسل الصديق المناسب: الخلايا التائية أم خلايا NK؟',
        fr: 'Lis l’étiquette et envoie le bon ami : lymphocytes T ou cellules NK ?',
        pt: 'Olhe a etiqueta e mande o amigo certo: células T ou células NK?',
        ru: 'Смотрите на метку и посылайте нужного друга: Т-клетки или NK-клетки?',
        ja: '札を見て、ぴったりの仲間を送ろう。T細胞？それともNK細胞？',
        ko: '표를 보고 알맞은 친구를 보내요. T세포일까요, NK세포일까요?',
        it: 'Guarda l’etichetta e manda l’amico giusto: cellule T o cellule NK?',
    },
};

export default article;
