import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-rice-field',
    topic: 'plants',
    date: '2026-12-23T10:06',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/rice-field/4-flowering-vi-1440x900.webp',
            crop: [315, 80, 700],
            vi: 'Khóm lúa đang trổ bông trên ruộng bậc thang, thấy cả bộ rễ dưới bùn.',
            en: 'A flowering rice plant on a terraced field, with its roots visible in the mud.',
        },
        {
            from: 'docs/nghiep-vu/anh/rice-field/news-2-leaf-sign-1440x900.webp',
            crop: [311, 50, 729],
            vi: 'Bong bóng hiện dấu hiệu trên lá: mép lá già cháy nâu. Đoán xem cây thiếu chất gì nhé.',
            en: 'A bubble shows the sign on the leaves: brown edges on old ones. Can you tell what is missing?',
        },
        {
            from: 'docs/nghiep-vu/anh/rice-field/news-3-ripe-1440x900.webp',
            crop: [325, 120, 700],
            vi: 'Ngày 120: bông lúa chín vàng, nặng hạt và cúi xuống.',
            en: 'Day 120: the ears are golden, heavy with grain and bowing down.',
        },
    ],
    vi: {
        title: 'Chip Chăm Ruộng Lúa: 120 ngày từ hạt thóc tới bông chín',
        dek: 'Rễ, thân, lá: khâu nào yếu thì cả khóm chờ. Mẹo đọc màu lá, giữ mực nước và gặt vụ đầu đủ 30 sao.',
        story: [
            'Chip xắn quần lội ruộng! Mới đầu Chip chỉ lo nuôi lá cho thật to. Lá to đùng mà cây chẳng lớn thêm chút nào.',
            'Nhìn kỹ mới thấy thẻ ghi: "Chưa tăng: chờ thân". À, nước chưa lên kịp thì lá to cũng ngồi chơi.',
            'Từ đó Chip chăm cả ba cùng lúc. Tới ngày bông lúa cúi xuống, Chip vui muốn nhảy lên.',
        ],
        steps: [
            'Chạm vào cây lúa để lá làm ra đường. Đường dùng để nuôi rễ, thân, lá.',
            'Nhìn chuỗi Rễ → Thân → Lá. Nuôi khâu có chữ "yếu" trước.',
            'Bấm nút giọt nước để thêm hoặc bớt nước, giữ mực nước trong vùng xanh thì đường nhân 1,5.',
            'Lá đổi màu thì chọn Đạm, Lân hoặc Kali cho đúng. Chọn sai không mất gì.',
            'Bật hormone đúng giai đoạn, mỗi loại một lần mỗi vụ.',
            'Tới ngày 120 thì vào "Gặt", bấm "Gặt vụ này". Hạt giống giữ lại giúp vụ sau lớn nhanh hơn.',
        ],
        tips: [
            'Lá già vàng trước: thiếu đạm. Cây thấp, lá xanh sẫm: thiếu lân. Mép lá già vàng nâu: thiếu kali.',
            'Đừng bón đạm khi cây đã đủ, cây sẽ ngả một lúc.',
            'Vùng xanh của nước đổi theo giai đoạn. Lúc đẻ nhánh, ruộng cạn bớt vẫn ổn; lúc trổ bông thì nhớ giữ nước.',
            'Có 420 đường thì mở nhánh ngay. Nhánh và bông nhân sức của cả khóm.',
            'Bấm kính soi một lần để lấy sao, rồi ngắm lông hút và khí khổng.',
        ],
        facts: [
            'Rễ lúa có các khoang chứa khí. Oxygen theo đó đi xuống, nên rễ sống được trong bùn ngập nước.',
            'Hoa lúa có 6 nhị và không có cánh hoa sặc sỡ.',
            'Hạt gạo trắng chính là phần nội nhũ, nơi cây cất tinh bột cho mầm non.',
            'Khi thiếu nước, khí khổng đóng lại: cây giữ được nước nhưng cũng nhận ít CO₂ hơn.',
        ],
        who: 'Hợp với mọi lứa tuổi, nhất là khi có ông bà kể chuyện đồng áng bên cạnh.',
        time: 'Khoảng 10–15 phút một vụ. Vắng mặt thì cây vẫn lớn chậm, không bao giờ chết.',
        dare: 'Chip gặt xong vụ lúa 120 ngày rồi. Khóm lúa của bạn trổ bông chưa?',
        share: {
            question: 'Lá lúa già bị vàng trước, cây đang thiếu gì',
            topic: 'cây lúa lớn lên thế nào',
            subject: 'Sinh học',
        },
        note: 'Ngoài đời, phân bón chỉ người lớn được dùng.',
    },
    en: {
        title: 'Chip and the Rice Field: 120 days from seed to ripe grain',
        dek: 'Roots, stem, leaves: the weakest one holds everybody back. Tips for reading leaf colours, water and all 30 stars.',
        story: [
            'I rolled up my trousers and stepped into the field! At first I only fed the leaves. They got huge, and the plant did not grow any faster.',
            'Then I read the card: it was waiting for the stem. With no water coming up, big leaves just sit there.',
            'So I cared for all three together. The day the ears bowed down, I nearly jumped for joy.',
        ],
        steps: [
            'Tap the plant so its leaves make sugar. Sugar feeds roots, stem and leaves.',
            'Watch the chain Roots → Stem → Leaves. Feed the weak one first.',
            'Use the drop buttons to add or drain water. Inside the green zone you earn 1.5 times.',
            'When the leaves change colour, choose nitrogen, phosphorus or potassium. A wrong choice costs nothing.',
            'Switch on each hormone at its stage, once per season.',
            'On day 120, open the harvest tab and bring it in. The seeds you keep help the next season grow faster.',
        ],
        tips: [
            'Old leaves turn yellow first: nitrogen. Short plant, dark green leaves: phosphorus. Brown edges on old leaves: potassium.',
            'Do not add nitrogen when the plant has enough, or it leans over for a while.',
            'The green water zone changes with the stage. Tillering is fine with less water, flowering is not.',
            'Open tillers as soon as you have 420 sugar. Tillers and ears multiply the whole plant.',
            'Use the lens once for a star, then stay to look at root hairs and stomata.',
        ],
        facts: [
            'Rice roots have air spaces. Oxygen travels down them, so the roots can live in flooded mud.',
            'A rice flower has 6 stamens and no bright petals.',
            'A white rice grain is the endosperm, where the plant stores starch for its seedling.',
            'When water is short, stomata close: the plant keeps its water but also takes in less CO₂.',
        ],
        who: 'All ages, even better with a grandparent who knows the fields.',
        time: 'About 10–15 minutes a season. While you are away the plant grows slowly and never dies.',
        dare: 'Chip has harvested a 120-day season. Is your rice flowering yet?',
        share: {
            question: 'The old rice leaves turn yellow first: what is the plant missing',
            topic: 'how rice grows',
            subject: 'biology',
        },
        note: 'In real life, only grown-ups may handle fertiliser.',
    },
    cards: {
        zh: '根、茎、叶哪一环弱，整株都要等。学会看叶色、管水位。',
        es: 'Raíz, tallo, hojas: el más débil frena a todos. Aprende a leer las hojas y el agua.',
        hi: 'जड़, तना, पत्ती: सबसे कमज़ोर कड़ी सबको रोकती है। पत्तियाँ और पानी पढ़ना सीखें।',
        ar: 'الجذور والساق والأوراق: الأضعف يؤخر الجميع. تعلّم قراءة الأوراق ومستوى الماء.',
        fr: 'Racines, tige, feuilles : le plus faible freine tout. Apprends à lire les feuilles et l’eau.',
        pt: 'Raízes, caule, folhas: o mais fraco atrasa todos. Aprenda a ler as folhas e a água.',
        ru: 'Корни, стебель, листья: слабое звено держит всех. Учитесь читать листья и воду.',
        ja: '根、茎、葉。いちばん弱いところが全体を待たせます。葉の色と水位の読み方。',
        ko: '뿌리, 줄기, 잎 중 가장 약한 곳이 전체를 늦춰요. 잎 색과 물 높이를 읽어 봐요.',
        it: 'Radici, fusto, foglie: il più debole frena tutti. Impara a leggere foglie e acqua.',
    },
};

export default article;
