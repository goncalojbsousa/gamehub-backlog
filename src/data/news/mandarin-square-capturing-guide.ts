import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-o-an-quan',
    topic: 'puzzle',
    date: '2026-12-23T13:04',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/mandarin-square-capturing/1-pick-direction-1440x900.webp',
            crop: [370, 90, 720],
            vi: 'Chạm một ô của mình, rồi chọn hướng rải bằng mũi tên trái hoặc phải.',
            en: 'Tap one of your squares, then choose the way to sow with the left or right arrow.',
        },
        {
            from: 'docs/nghiep-vu/anh/mandarin-square-capturing/2-capture-lord-1440x900.webp',
            crop: [70, 0, 900],
            vi: 'Ô quan đã có đủ 5 dân nên ăn được: 10 điểm quan cộng 5 dân, vậy là +15.',
            en: 'The lord square held 5 stones, so it can be taken: 10 for the lord plus 5 stones makes +15.',
        },
        {
            from: 'docs/nghiep-vu/anh/mandarin-square-capturing/3-late-round-1440x900.webp',
            crop: [690, 175, 690],
            vi: 'Cuối ván, bàn đã vắng. Cả hai viên quan đỏ nằm trong kho của Chip.',
            en: 'Late in the round the board is nearly bare. Both red lords are in Chip’s store.',
        },
    ],
    vi: {
        title: 'Ô ăn quan: rải sỏi khéo, ăn quan 10 điểm',
        dek: 'Luật ô ăn quan từng bước, nước mở màn có điểm ngay và mẹo canh ô quan đủ 5 dân. Chơi với máy, có mức Dễ và Khó.',
        story: [
            'Chip nhặt được một viên gạch non và vẽ ngay mười ô vuông trên sân. Thêm hai nửa vòng tròn ở hai đầu, thế là có bàn chơi.',
            'Ván đầu, Chip thấy viên quan đỏ là lao tới. "Quan non!" Ô quan mới có một viên dân, chưa ăn được. Chip đứng gãi tai.',
            'Ván sau Chip chờ. Ô quan đầy dần, ba viên, bốn viên, năm viên... Lúc ấy Chip mới rải. Cộp, cộp, cộp, và viên quan đỏ bay về kho!',
        ],
        steps: [
            'Chọn "Dễ" hoặc "Khó" rồi bấm "Bắt đầu". Năm ô hàng dưới là của bạn (cầm điện thoại dọc thì là cột bên phải), bạn đi trước.',
            'Chạm một ô có sỏi ở hàng mình, rồi chạm ◀ hoặc ▶ để chọn hướng. Cầm điện thoại dọc thì mũi tên là ▲ và ▼.',
            'Sỏi tự rải mỗi ô một viên, qua cả ô quan. Rải hết mà ô kế tiếp có sỏi thì bốc lên rải tiếp.',
            'Ô kế tiếp trống, ô sau nữa có sỏi: bạn ăn hết ô đó. Cứ một ô trống rồi một ô có sỏi thì được ăn tiếp.',
            'Rải xong mà gặp ngay ô quan có quân, hoặc hai ô trống liền nhau, thì tới lượt máy.',
            'Hết cả hai ô quan là hết ván. Mỗi bên lấy nốt sỏi trên hàng mình. Quan tính 10 điểm, dân tính 1 điểm.',
        ],
        tips: [
            'Nước mở màn: có 10 cách đi, 8 cách ăn ngay 6 điểm. Hai cách còn lại, lấy ô ngoài cùng rải về phía quan sát bên, thì không ăn được gì.',
            'Ô quan còn viên quan đỏ mà dưới 5 dân là "quan non", chưa ăn được. Đủ 5 dân thì ăn một lần ít nhất 15 điểm.',
            'Cả bàn có 70 điểm: 50 dân và hai quan. Hết ván mà bạn có từ 36 điểm trở lên là thắng.',
            'Đừng để hàng mình trống trơn. Tới lượt mà hết dân, bạn phải lấy 5 điểm trong kho rải lại, thiếu thì vay máy.',
            'Trước khi chạm mũi tên, đếm thử viên cuối rơi vào đâu, rồi nhìn hai ô sau đó: trống trước, có sỏi sau là ăn.',
        ],
        facts: [
            'Ô ăn quan là trò chơi dân gian của trẻ em Việt Nam. Chỉ cần viên phấn hay mẩu gạch để vẽ bàn, và sỏi để làm quân.',
            'Họa sĩ Nguyễn Phan Chánh vẽ bức tranh lụa "Chơi ô ăn quan" năm 1931. Đây là một trong những tranh lụa Việt Nam nổi tiếng nhất.',
            'Ô ăn quan có nhiều họ hàng xa. Những trò rải quân quanh các ô như thế được gọi chung là mancala, có ở nhiều nước châu Phi và châu Á.',
            'Mỗi nơi chơi một kiểu, có nơi cho ăn quan non. Bài này kể đúng luật trong game.',
        ],
        who: 'Cả nhà. Bạn nhỏ tập đếm, ông bà nhớ lại sân nhà ngày xưa.',
        time: 'Khoảng 3–5 phút một ván. Bấm "Tua nhanh" nếu không muốn chờ rải sỏi.',
        dare: 'Chip thắng máy mức Khó 48 – 22, ăn được cả hai quan. Bạn ăn được mấy quan?',
        share: {
            question: 'Bạn còn nhớ cách chơi ô ăn quan không',
            topic: 'cách đếm và tính trước',
        },
    },
    en: {
        title: 'O An Quan: sow the stones, take the lord',
        dek: 'Vietnam’s sowing game step by step: first moves that score at once, and when a lord can be taken. Play the computer on two levels.',
        story: [
            'I found a soft piece of brick and drew ten squares on the yard. Two half circles at the ends, and there was my board.',
            'In my first round I rushed at the red lord. "Too young!" Its square held one stone only, so it could not be taken. I scratched my ear.',
            'Next round I waited. The lord’s square filled up: three stones, four, five... Then I sowed. Tock, tock, tock, and the red lord flew into my store!',
        ],
        steps: [
            'Pick "Easy" or "Hard" and press "Start". The five squares at the bottom are yours (the right column on an upright phone), and you go first.',
            'Tap a square with stones in your row, then ◀ or ▶ for the direction. With the phone upright the arrows are ▲ and ▼.',
            'The stones drop one per square, lord squares too. If the next square has stones when you run out, you pick them up and go on.',
            'Next square empty and the one after it full: you capture that one. Empty, full, empty, full lets you capture again.',
            'If you stop right before a lord square with something in it, or before two empty squares, it is the computer’s turn.',
            'When both lord squares are cleared the round ends. Each side takes the stones left in its row. A lord is 10 points, a stone is 1.',
        ],
        tips: [
            'Opening: there are 10 first moves and 8 of them take 6 points at once. The other two, an end square sown towards the lord beside it, take nothing.',
            'A lord with fewer than 5 stones around it cannot be taken yet. From 5 stones on, one capture brings at least 15 points.',
            'The whole board is worth 70 points: 50 stones and two lords. Finish with 36 or more and the round is yours.',
            'Do not let your row run dry. If it is empty on your turn, 5 points from your store go back on the board, borrowed if you are short.',
            'Before you tap an arrow, count where the last stone lands and look at the next two squares: empty first, stones second means a capture.',
        ],
        facts: [
            'O an quan is a folk game of Vietnamese children. A piece of chalk or brick draws the board, and pebbles are the pieces.',
            'The painter Nguyen Phan Chanh made the silk painting "Playing O An Quan" in 1931. It is one of the best known Vietnamese silk paintings.',
            'The game has distant cousins. Games of sowing pieces around a ring of squares are called mancala and are played in many countries of Africa and Asia.',
            'Rules differ from place to place, and some let you take a young lord. This guide follows the rules in the game.',
        ],
        who: 'The whole family. Children practise counting, and grandparents remember the yard at home.',
        time: 'About 3–5 minutes a round. Press "Fast forward" if you would rather not watch the sowing.',
        dare: 'Chip beat the computer 48 to 22 on Hard and took both lords. How many can you take?',
        share: {
            question: 'Have you ever played O An Quan, Vietnam’s sowing game',
            topic: 'counting and planning ahead',
        },
    },
    cards: {
        zh: '越南民间播石子游戏：一步步学规则，等官格里有 5 颗石子再吃官。',
        es: 'El juego vietnamita de sembrar piedras: reglas paso a paso y cuándo capturar la pieza de 10 puntos.',
        hi: 'वियतनाम का कंकड़ बोने वाला लोक खेल: नियम कदम दर कदम, और 10 अंक वाला बड़ा पत्थर कब लें।',
        ar: 'لعبة الحصى الشعبية من فيتنام: القواعد خطوة بخطوة ومتى تأخذ الحجر الكبير ذا العشر نقاط.',
        fr: 'Le jeu de semailles vietnamien : les règles pas à pas et le bon moment pour prendre la pièce à 10 points.',
        pt: 'O jogo vietnamita de semear pedrinhas: regras passo a passo e quando capturar a peça de 10 pontos.',
        ru: 'Вьетнамская народная игра с камешками: правила по шагам и когда брать большой камень за 10 очков.',
        ja: 'ベトナムの伝統的な石まき遊び。ルールを順番に学び、10点の大きな石を取るタイミングをつかもう。',
        ko: '베트남 전통 돌 뿌리기 놀이. 규칙을 차근차근 배우고 10점짜리 큰 돌을 잡을 때를 노려요.',
        it: 'Il gioco vietnamita di semina: le regole passo passo e quando catturare la pietra da 10 punti.',
    },
};

export default article;
