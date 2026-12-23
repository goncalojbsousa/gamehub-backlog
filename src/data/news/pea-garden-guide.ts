import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-pea-garden',
    topic: 'plants',
    date: '2026-12-23T10:07',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/pea-garden/6-middle-1440x900-vi.webp',
            crop: [60, 110, 790],
            vi: 'Bảy luống đậu hoa tím và hoa trắng, dưới mỗi cây có ghi kiểu gene.',
            en: 'Seven beds of purple and white peas, each plant with its genotype below.',
        },
        {
            from: 'docs/nghiep-vu/anh/pea-garden/news-2-punnett-1440x900.webp',
            crop: [400, 140, 640],
            vi: 'Ô Punnett của Aa tự thụ phấn: một trong bốn ô là hoa trắng.',
            en: 'The Punnett square of Aa selfed: one square in four is white.',
        },
        {
            from: 'docs/nghiep-vu/anh/pea-garden/news-3-test-young-1440x900.webp',
            crop: [355, 165, 730],
            vi: '160 cây con đã đếm xong. Gieo thử đời con thì thấy ngay cây nào là AA, cây nào là Aa.',
            en: 'All 160 young plants counted. Testing their young shows which plants are AA and which are Aa.',
        },
    ],
    vi: {
        title: 'Chip Trồng Vườn Đậu: đoán màu hoa như Mendel',
        dek: 'Lai hai cây đậu, đoán đời con rồi đếm đủ 160 cây. Hiểu vì sao hoa trắng biến mất rồi quay lại, và lấy trọn 30 sao.',
        story: [
            'Chip trồng một cây hoa tím cạnh một cây hoa trắng. Đời con ra... toàn hoa tím! Hoa trắng đi đâu mất rồi?',
            'Chip cho đời con ấy tự thụ phấn. Hoa trắng quay lại, cứ bốn cây thì chừng một cây.',
            'Hơn 150 năm trước, ông Mendel cũng đếm từng hạt, từng cây đậu như thế. Trong vườn này, bạn là người đếm.',
        ],
        steps: [
            'Chạm vào cây để tưới và nhận hạt. Dùng hạt nâng giàn leo, đất, nhà kính và mở thêm luống.',
            'Vào "Lai giống", chọn hai cây. Chạm một cây hai lần là cho nó tự thụ phấn.',
            'Đoán tỉ lệ đời con. Đoán sai không mất gì, còn có nút "Gieo luôn, không đoán".',
            'Đếm 160 cây con, rồi bấm "Vì sao? Xem ô Punnett".',
            'Chọn cây con đem trồng. Nhãn có dấu "?" thì bấm "Gieo thử đời con" để biết cây có thuần chủng không.',
            'Từ 8 sao là kết vụ được. Đạt 18 sao thì vụ sau mở ra.',
        ],
        tips: [
            'Lai AA với aa: đời con toàn Aa, nên không có hoa trắng. Đó là câu đoán đầu tiên của bạn.',
            'Lai Aa với Aa: khoảng 1/4 hoa trắng. Số đếm thật luôn lệch một chút, đừng lo.',
            'Gặp yêu cầu thu hạt hoa trắng thì vào "Kho hạt", trồng giống aa vào mọi luống. Cây thuần chủng cho toàn hạt đúng loại, cây lai chỉ cho một phần.',
            'Muốn biết một cây hoa tím giấu gì, lai nó với cây hoa trắng. Có con hoa trắng là lộ ngay.',
        ],
        facts: [
            'Mendel đếm được 705 cây hoa tím và 224 cây hoa trắng, tỉ lệ 3,15 : 1.',
            'Hạt đậu nhăn vì thiếu một enzyme tạo tinh bột. Hạt có nhiều đường, hút nhiều nước, rồi nhăn lại khi khô.',
            'Cây đậu Hà Lan có 14 nhiễm sắc thể, xếp thành 7 cặp.',
            'Vi khuẩn Rhizobium sống trong nốt sần ở rễ đậu và lấy đạm từ không khí.',
        ],
        who: 'Rất hợp với các bạn học Sinh lớp 12. Nhỏ tuổi hơn thì bắt đầu với vụ một, mỗi lần chỉ có một việc để làm.',
        time: 'Khoảng 7–12 phút một vụ, có năm vụ. Game tự lưu trên máy.',
        dare: 'Hai cây hoa tím có thể sinh ra cây hoa trắng không? Đoán trước, rồi vào vườn của Chip kiểm tra!',
        share: {
            question: 'Hai cây đậu hoa tím có sinh ra cây hoa trắng được không',
            topic: 'màu hoa truyền từ đời này sang đời sau',
            subject: 'Sinh học',
        },
    },
    en: {
        title: 'Chip and the Pea Garden: guess flower colours like Mendel',
        dek: 'Cross two pea plants, guess the young and count all 160. See why white flowers vanish and come back.',
        story: [
            'I planted a purple pea next to a white one. All the young were... purple! Where did white go?',
            'I let those young plants pollinate themselves. White came back, about one plant in four.',
            'More than 150 years ago Mendel counted peas like this, seed by seed and plant by plant. In this garden, you do the counting.',
        ],
        steps: [
            'Tap a plant to water it and get seeds. Spend seeds on the trellis, soil, greenhouse and new beds.',
            'Open the crossing tab and choose two plants. Tap one plant twice to let it self-pollinate.',
            'Guess the ratio. A wrong guess costs nothing, and you may also sow without guessing.',
            'Count the 160 young plants, then press “Why?” to open the Punnett square.',
            'Choose a young plant to grow. If its label has a “?”, sow its seeds as a test to see whether it breeds true.',
            'You can finish a season from 8 stars. With 18 the next one opens.',
        ],
        tips: [
            'AA with aa: all young are Aa, so no white flowers. That is your first guess.',
            'Aa with Aa: about 1/4 white. Real counts are always a little off, and that is fine.',
            'Asked for white-flower seed? Open the seed store and plant aa in every bed. Pure plants give only the right seeds, a hybrid only some.',
            'To learn what a purple plant hides, cross it with a white one. A single white child gives it away.',
        ],
        facts: [
            'Mendel counted 705 purple-flowered and 224 white-flowered plants, a ratio of 3.15 : 1.',
            'Wrinkled peas lack an enzyme that makes starch. They hold more sugar, take in more water, then shrivel as they dry.',
            'A garden pea has 14 chromosomes, in 7 pairs.',
            'Rhizobium bacteria live in nodules on pea roots and take nitrogen from the air.',
        ],
        who: 'Great for students of genetics. Younger players can start with season one, where there is one thing to do at a time.',
        time: 'About 7–12 minutes a season, five seasons in all. The game saves on your device.',
        dare: 'Can two purple peas have a white child? Guess first, then check in Chip’s garden!',
        share: {
            question: 'Can two purple peas have a white child',
            topic: 'how flower colours are passed on',
            subject: 'biology',
        },
    },
    cards: {
        zh: '像孟德尔一样给豌豆杂交，先猜比例，再数 160 株幼苗。',
        es: 'Cruza guisantes como Mendel: adivina la proporción y cuenta 160 plantas.',
        hi: 'मेंडल की तरह मटर का संकरण करें, अनुपात का अंदाज़ा लगाएँ और 160 पौधे गिनें।',
        ar: 'هجّن البازلاء مثل مندل، وخمّن النسبة، ثم عُدّ 160 نبتة.',
        fr: 'Croise des pois comme Mendel : devine la proportion, puis compte 160 plants.',
        pt: 'Cruze ervilhas como Mendel: adivinhe a proporção e conte 160 plantas.',
        ru: 'Скрещивайте горох, как Мендель: угадайте соотношение и сосчитайте 160 растений.',
        ja: 'メンデルのようにエンドウをかけ合わせ、比を予想して160株を数えよう。',
        ko: '멘델처럼 완두를 교배하고 비율을 예상한 뒤 160그루를 세어 봐요.',
        it: 'Incrocia piselli come Mendel: indovina il rapporto e conta 160 piante.',
    },
};

export default article;
