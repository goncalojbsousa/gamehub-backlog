import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-me-cung-giang-sinh',
    topic: 'puzzle',
    date: '2026-12-23T14:03',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/snow-maze/1-first-maze-1440x900.webp',
            crop: [40, 45, 850],
            vi: 'Màn 1: chữ Đ viền vàng là chữ cần nhặt trước. Hai quả xám H và M không thuộc về từ này.',
            en: 'Level 1 in the Vietnamese game: pick up the Đ with the gold ring first. The grey H and M are not in the word.',
        },
        {
            from: 'docs/nghiep-vu/anh/snow-maze/2-hint-1440x900.webp',
            crop: [20, 60, 800],
            vi: 'Bấm "Gợi ý": một đường nét đứt màu cam dẫn tới chữ tiếp theo.',
            en: 'Press Hint and an orange dashed line leads to the next letter.',
        },
        {
            from: 'docs/nghiep-vu/anh/snow-maze/3-last-maze-1440x900.webp',
            crop: [560, 60, 800],
            vi: 'Màn 6 đông vui hơn hẳn: nhiều ngõ cụt, nhiều bông tuyết và cả một cụm từ dài.',
            en: 'Level 6 is much busier: more dead ends, more snowflakes and a longer phrase.',
        },
    ],
    vi: {
        title: 'Mê cung Giáng Sinh: đưa chim cánh cụt tới cây thông',
        dek: 'Nhặt đủ chữ dọc đường, ghép thành một từ mùa lễ rồi tới cây thông. Mẹo nhận ra ngõ cụt và chọn bông tuyết đáng nhặt.',
        story: [
            'Bạn chim cánh cụt của Chip đi trang trí cây thông. Cầm cả hộp quả châu có chữ, bạn ấy vấp một cái... lăn hết vào mê cung tuyết!',
            'Chip chạy theo nhặt hộ. Rẽ trái: một chữ. Rẽ phải: ngõ cụt, chỉ có một quả châu xám lạ hoắc.',
            'Tới lúc đủ chữ, cây thông ở cuối đường sáng lên. Hai bạn ngồi nghỉ, chia nhau cốc ca cao nóng.',
        ],
        steps: [
            'Bấm "Bắt đầu". Vuốt trên màn hình, hoặc dùng phím mũi tên hay W A S D, để chim cánh cụt trượt đi.',
            'Nhìn từ cần ghép ở phía trên. Ô viền vàng là chữ phải nhặt tiếp theo.',
            'Nhặt chữ theo đúng thứ tự. Đủ chữ rồi thì đi tới cây thông.',
            'Lạc đường thì bấm "Gợi ý". Mỗi màn có ba lần, mỗi lần trừ 100 điểm.',
            'Có sáu màn, mê cung rộng dần. Mỗi lượt chơi là những mê cung mới.',
        ],
        tips: [
            'Quả châu xám là chữ không có trong từ, và luôn nằm ở ngõ cụt. Thấy xám thì đừng rẽ, nhặt nhầm bị trừ 40 điểm.',
            'Các chữ đúng nằm sẵn trên đường tới cây thông, theo thứ tự. Cứ đi từ chữ này sang chữ kế tiếp là tới nơi.',
            'Bông tuyết được 25 điểm, bằng năm giây về sớm. Ngõ nào vào ra mất ít hơn năm giây thì đáng rẽ.',
            'Mỗi màn có một mốc giờ, chậm hơn mốc cũng không bị trừ thêm. Đi chậm rồi thì cứ thong thả nhặt bông tuyết.',
            'Bấm hướng rẽ trước khi tới ngã ba. Chim cánh cụt sẽ nhớ và rẽ luôn, không phải dừng lại.',
        ],
        facts: [
            'Trong mê cung này, giữa hai điểm bất kỳ chỉ có đúng một đường đi, vì không có lối nào chạy vòng lại.',
            'Vì không có đường vòng, bạn có thể chạm tay vào một bên tường và đi mãi: thế nào cũng tới đích, dù hơi lâu.',
            'Bông tuyết thường có sáu cánh, vì các phân tử nước trong băng xếp thành hình sáu cạnh.',
            'Chim cánh cụt hoang dã sống gần như hoàn toàn ở nửa phía nam Trái Đất.',
        ],
        who: 'Bạn nhỏ đang tập đọc rất hợp với những màn đầu. Hai màn cuối đủ rộng cho cả người lớn.',
        time: 'Khoảng 5–8 phút cho cả sáu màn.',
        dare: 'Bạn có qua hết sáu màn mà không cần gợi ý lần nào không?',
        share: {
            question: 'Bạn có nhận ra ngõ cụt trước khi rẽ vào không',
            topic: 'cách ghép chữ thành từ',
        },
    },
    en: {
        title: 'Christmas Maze: guide the penguin to the tree',
        dek: 'Pick up letters along the way, spell a holiday word and reach the tree. Tips for spotting dead ends and good snowflakes.',
        story: [
            'My penguin friend set out to decorate the tree, carrying a box of baubles with letters. One little trip... and they all rolled into the snow maze!',
            'I ran in to help. Left turn: a letter. Right turn: a dead end with a strange grey bauble.',
            'When we had every letter, the tree at the end lit up. We sat down for a rest and shared a cup of hot cocoa.',
        ],
        steps: [
            'Press Start. Swipe on the screen, or use the arrow keys or W A S D, to send the penguin sliding.',
            'Look at the word at the top. The letter with the gold ring is the one to pick up next.',
            'Collect the letters in order. When you have them all, go to the tree.',
            'Lost? Press Hint. You have three on each level, and each costs 100 points.',
            'There are six levels and the mazes grow. Every round brings new mazes.',
        ],
        tips: [
            'A grey bauble is a letter that is not in the word, and it always sits in a dead end. Do not turn there: it costs 40 points.',
            'The right letters lie on the way to the tree, in order. Go from one to the next and you will get there.',
            'A snowflake is worth 25 points, the same as finishing five seconds sooner. Take the detour if it is shorter than that.',
            'Each level has a target time, and going over it costs nothing more. Already late? Collect snowflakes at your ease.',
            'Press the turn before you reach the junction. The penguin remembers it and turns without stopping.',
        ],
        facts: [
            'In these mazes there is exactly one route between any two points, because no path loops back.',
            'With no loops, you can keep one hand on a wall and walk on: you will reach the goal, even if it takes a while.',
            'Snowflakes usually have six arms, because the water molecules in ice line up in six-sided rings.',
            'Wild penguins live almost entirely in the southern half of the Earth.',
        ],
        who: 'The first levels suit children who are learning to read. The last two are big enough for grown-ups.',
        time: 'About 5–8 minutes for all six levels.',
        dare: 'Can you finish all six levels without a single hint?',
        share: {
            question: 'Can you spot a dead end before you turn into it',
            topic: 'how letters make a word',
        },
    },
    cards: {
        zh: '带小企鹅穿过雪地迷宫，沿路捡字母拼成节日单词，再走到圣诞树下。共 6 关。',
        es: 'Guía al pingüino por el laberinto de nieve, junta las letras de una palabra y llega al árbol. 6 niveles.',
        hi: 'पेंगुइन को बर्फ की भूलभुलैया से ले जाएँ, अक्षर चुनकर शब्द बनाएँ और पेड़ तक पहुँचें। 6 स्तर।',
        ar: 'قُد البطريق عبر متاهة الثلج، واجمع حروف الكلمة ثم صِل إلى الشجرة. 6 مراحل.',
        fr: 'Guide le manchot dans le labyrinthe de neige, ramasse les lettres du mot et rejoins le sapin. 6 niveaux.',
        pt: 'Leve o pinguim pelo labirinto de neve, junte as letras da palavra e chegue à árvore. 6 fases.',
        ru: 'Проведите пингвина по снежному лабиринту, соберите буквы слова и дойдите до ёлки. 6 уровней.',
        ja: 'ペンギンを雪の迷路に導き、文字を集めて言葉を作り、ツリーへ。全6ステージ。',
        ko: '펭귄을 눈 미로로 이끌며 글자를 모아 단어를 완성하고 트리까지 가요. 모두 6단계.',
        it: 'Guida il pinguino nel labirinto di neve, raccogli le lettere della parola e raggiungi l’albero. 6 livelli.',
    },
};

export default article;
