import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-2048',
    topic: 'puzzle',
    date: '2026-12-23T11:45',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/merge-2048/1-corner-1440x900.webp',
            crop: [455, 196, 530],
            vi: 'Ô 64 nằm yên ở góc, ô 32 đứng sát bên. Hai ô 4 và hai ô 2 đang chờ một cú vuốt xuống.',
            en: 'The 64 rests in the corner with the 32 beside it. Two 4s and two 2s wait for one swipe down.',
        },
        {
            from: 'docs/nghiep-vu/anh/merge-2048/2-two-1024-1440x900.webp',
            crop: [415, 156, 610],
            vi: 'Hai ô 1024 đứng cạnh nhau ở hàng dưới cùng. Thêm một lần vuốt nữa thôi!',
            en: 'Two 1024 tiles side by side in the bottom row. Just one more swipe!',
        },
        {
            from: 'docs/nghiep-vu/anh/merge-2048/3-2048-1440x900.webp',
            crop: [415, 156, 610],
            vi: 'Ô 2048 ở góc trên bên trái. Lượt chơi chưa dừng, bạn còn ghép tiếp được.',
            en: 'The 2048 tile in the top left corner. The round goes on, so you can keep merging.',
        },
    ],
    vi: {
        title: 'Ghép số 2048: giữ một góc, dọn một hàng, đi thật xa',
        dek: 'Vuốt để hai ô giống nhau nhập làm một. Chip chỉ cách giữ ô lớn ở góc, chừa chỗ trống và gỡ thế khi lưới sắp đầy.',
        story: [
            'Chip có một ngăn tủ 16 ô. Cứ cất vào một món thì lại có thêm một món nhỏ xíu rơi vào. Dọn hoài mà sao không hết!',
            'Rồi Chip nghĩ ra một cách: món to nhất để hẳn trong góc, không đụng tới nữa. Món vừa đứng cạnh, món nhỏ ở ngoài.',
            'Thế là tủ tự gọn. Hai món nhỏ nhập lại thành món vừa, hai món vừa thành món to, rồi "cạch" một tiếng ở trong góc. Sướng tai lắm!',
        ],
        steps: [
            'Bấm "Bắt đầu". Trên lưới 4×4 có sẵn hai ô số.',
            'Vuốt trái, phải, lên hoặc xuống. Trên máy tính thì dùng phím mũi tên. Mọi ô cùng trượt về phía đó.',
            'Hai ô giống nhau chạm nhau thì nhập làm một: 2 và 2 thành 4, 4 và 4 thành 8.',
            'Sau mỗi lần vuốt có thêm một ô mới, thường là số 2, thỉnh thoảng là số 4.',
            'Mỗi lần ghép được cộng điểm bằng số trên ô mới. Ghép ra 64 thì được 64 điểm.',
            'Lưới đầy và không còn hai ô giống nhau nào cạnh nhau thì hết lượt. Muốn dừng sớm thì bấm "Kết thúc lượt".',
        ],
        tips: [
            'Chọn một góc cho ô lớn nhất, rồi vuốt chủ yếu theo hai hướng dẫn về góc đó.',
            'Tránh hướng thứ tư. Chip cho máy vuốt thử 2.000 lượt mỗi kiểu: vuốt bừa thì khoảng 9% lượt có ô 256, còn tránh một hướng tới khi kẹt thì được khoảng 46%.',
            'Giữ hàng có ô lớn luôn đầy. Hàng đầy thì vuốt ngang không làm ô lớn chạy khỏi góc.',
            'Xếp số giảm dần từ góc ra: 64, 32, 16, 8. Khi có thêm một ô 8, cả hàng nhập lại liên tiếp.',
            'Ba ô giống nhau trên một hàng thì chỉ hai ô phía bạn vuốt tới nhập trước. Nghĩ tới điều này trước khi vuốt.',
            'Lưới sắp đầy thì ưu tiên nước nào ghép được nhiều cặp nhất, chưa cần ghép ô to.',
        ],
        facts: [
            '2048 là mười một số 2 nhân với nhau. Từ ô 2, nhân đôi thêm 10 lần nữa là tới.',
            'Nhân đôi 10 lần thì số lớn lên 1.024 lần, tức là hơn một nghìn lần một chút.',
            'Muốn có ô 2048 cần khoảng một nghìn lần vuốt. Ba lượt máy thử của Chip mất từ 962 tới 1.086 lần.',
            'Trên lưới 4×4, ô lớn nhất có thể ghép được theo lý thuyết là 131.072, tức là mười bảy số 2 nhân với nhau.',
        ],
        who: 'Bạn thích dọn dẹp, sắp xếp và nghĩ trước vài nước. Chơi một tay cũng được.',
        time: 'Khoảng 5–20 phút một lượt, càng quen càng đi được lâu.',
        dare: 'Chip hay kẹt ở ô 512. Bạn đưa được ô nào vào góc?',
        share: {
            question: 'Bạn đưa được ô nào vào góc: 256, 512 hay 1024',
            topic: 'cách các số gấp đôi lên',
            subject: 'Toán',
        },
    },
    en: {
        title: '2048 Merge: keep a corner, tidy a row, go far',
        dek: 'Swipe and equal tiles become one. Chip shows how to hold the biggest tile in a corner, keep space free and get out of a tight grid.',
        story: [
            'I have a cupboard with 16 spaces. Each time I put something away, another tiny thing drops in. It never ends!',
            'Then I had an idea: the biggest thing goes in the corner and stays there. Medium things stand beside it, small ones outside.',
            'The cupboard began to tidy itself. Two small ones made a medium one, two medium ones a big one, and then "clack" in the corner. Lovely sound!',
        ],
        steps: [
            'Press "Start". The 4×4 grid begins with two number tiles.',
            'Swipe left, right, up or down. On a computer use the arrow keys. Every tile slides that way.',
            'When two equal tiles meet they become one: 2 and 2 make 4, 4 and 4 make 8.',
            'After each swipe a new tile appears, usually a 2 and now and then a 4.',
            'Each merge gives as many points as the number on the new tile. Make a 64 and you get 64 points.',
            'The round is over when the grid is full and no equal tiles touch. To stop earlier, press "End round".',
        ],
        tips: [
            'Choose a corner for your biggest tile, then swipe mostly in the two directions that lead there.',
            'Avoid the fourth direction. I let a computer swipe 2,000 rounds each way: random swipes made a 256 in about 9% of rounds, avoiding one direction until stuck in about 46%.',
            'Keep the row with the big tile full. In a full row, swiping sideways cannot pull it out of the corner.',
            'Let the numbers go down from the corner: 64, 32, 16, 8. One more 8 and the whole row folds up step by step.',
            'With three equal tiles in a row, the two nearest the side you swipe to merge first. Think of that before you swipe.',
            'When the grid is nearly full, pick the move that merges the most pairs, even small ones.',
        ],
        facts: [
            '2048 is eleven 2s multiplied together. Start from a 2 and double it 10 more times.',
            'Doubling 10 times makes a number 1,024 times bigger, a little more than a thousand.',
            'A 2048 tile takes about a thousand swipes. My three computer test rounds needed between 962 and 1,086.',
            'On a 4×4 grid the biggest tile possible in theory is 131,072, which is seventeen 2s multiplied together.',
        ],
        who: 'Anyone who likes to tidy, sort and think a few moves ahead. One hand is enough.',
        time: 'About 5–20 minutes a round, longer as you get better.',
        dare: 'I often get stuck at 512. Which tile can you bring to the corner?',
        share: {
            question: 'Which tile can you bring to the corner: 256, 512 or 1024',
            topic: 'how numbers double',
            subject: 'maths',
        },
    },
    cards: {
        zh: '滑动合并相同的数字。把最大的方块留在角落，和 Chip 一起走得更远。',
        es: 'Desliza y une fichas iguales. Guarda la más grande en una esquina y llega lejos con Chip.',
        hi: 'स्वाइप करें और एक जैसी टाइलें मिलाएँ। सबसे बड़ी टाइल कोने में रखें और Chip के साथ आगे बढ़ें।',
        ar: 'اسحب لدمج المربعات المتساوية. أبقِ أكبر مربع في الزاوية وتقدّم بعيدًا مع Chip.',
        fr: 'Glisse et fusionne les tuiles égales. Garde la plus grande dans un coin et va loin avec Chip.',
        pt: 'Deslize e junte peças iguais. Guarde a maior em um canto e vá longe com o Chip.',
        ru: 'Сдвигайте и соединяйте одинаковые плитки. Держите самую большую в углу и пройдите дальше вместе с Chip.',
        ja: 'スワイプして同じ数字を合体。一番大きなタイルは角に置いて、Chipと遠くまで進もう。',
        ko: '밀어서 같은 숫자를 합쳐요. 가장 큰 타일은 구석에 두고 Chip과 함께 멀리 가 보세요.',
        it: 'Scorri e unisci le tessere uguali. Tieni la più grande in un angolo e vai lontano con Chip.',
    },
};

export default article;
