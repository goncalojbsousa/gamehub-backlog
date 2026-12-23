import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-molecule-lab',
    topic: 'chemistry',
    date: '2026-12-23T10:03',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/molecule-lab/3b-after-1440x900-vi.webp',
            crop: [285, 110, 720],
            vi: 'Nung đá vôi: kính lúp cho thấy CaCO₃ tách thành CaO và CO₂.',
            en: 'Heating limestone: the lens shows CaCO₃ splitting into CaO and CO₂.',
        },
        {
            from: 'docs/nghiep-vu/anh/molecule-lab/2-balance-1440x900-vi.webp',
            crop: [290, 200, 690],
            vi: 'Cân hai đĩa: bên nào nhiều nguyên tử hơn thì nặng hơn và chìm xuống.',
            en: 'The scale: the pan with more atoms is heavier and sinks.',
        },
        {
            from: 'docs/nghiep-vu/anh/molecule-lab/5-ph-1440x900-vi.webp',
            crop: [290, 60, 720],
            vi: 'Nhỏ base vào cốc acid. Màu chỉ thị và thanh pH đổi theo từng giọt.',
            en: 'Dropping base into acid. The indicator and the pH bar change with every drop.',
        },
    ],
    vi: {
        title: 'Chip Ghép Phân Tử: phòng thí nghiệm hoá học ngay trên điện thoại',
        dek: 'Kéo H chạm O là có nước. Cân bằng 13 phản ứng thật, đưa cốc acid về pH 7 và xếp hạng bốn kim loại cùng Chip.',
        story: [
            'Chip có một nguyên tử O với hai tay trống, và hai bạn H mỗi bạn một tay. Kéo lại gần... tách! Một giọt nước.',
            'Từ đó Chip nhìn đâu cũng thấy những bàn tay đang tìm nhau.',
            'Vui nhất là chiếc cân. Hai đĩa nghiêng qua nghiêng lại, tới lúc đứng yên thì phương trình cũng xong luôn. Không phải học thuộc gì cả.',
        ],
        steps: [
            'Vào "Ghép chất", lấy nguyên tử rồi kéo chạm nhau. Muốn nối thêm một tay thì chạm dấu + trên thanh nối.',
            'Sang "Phản ứng", bấm + và − để hai đĩa cân bằng nhau với số nhỏ nhất.',
            'Đặt bình cho phản ứng đã cân bằng. Bình tự làm ra mẫu.',
            'Có bình cần nguyên liệu từ bình khác, ví dụ đồng và nhôm cần O₂ từ bình điện phân nước.',
            'Vào "Thí nghiệm" để đưa cốc acid về pH 7 và xếp bốn kim loại từ mạnh tới yếu.',
        ],
        tips: [
            'Số tay: H 1, O 2, N 3, C 4, Cl 1. Thuộc năm số này là ghép được cả 8 chất.',
            'Cân nhôm với oxygen: bên trái O đi theo cặp 2, bên phải theo bộ 3. Nghĩ tới số 6.',
            'Một bình nhôm cần tới 3 bình điện phân. Đặt thêm bình cấp nguyên liệu trước.',
            'Gần pH 7 thì đổi sang từng giọt. Lỡ tay thì nhỏ một giọt acid để quay lại.',
            'Đủ 10 bình thì mua "tăng tốc", phản ứng đó nhanh gấp ba.',
        ],
        facts: [
            'Nung lá đồng trong không khí, nó nặng thêm, vì có thêm oxygen bám vào.',
            'Nung đá vôi thì vôi sống nhẹ hơn lúc đầu. Không có gì mất đi, phần còn lại là khí CO₂ đã bay ra.',
            'Nhôm tự khoác một lớp áo oxide dày chỉ vài nanomet, nên bên trong được che chở.',
            'Oxygen chiếm khoảng 21% thể tích không khí khô.',
        ],
        who: 'Hợp nhất với các bạn lớp 7, 8, 9 đang học Khoa học tự nhiên.',
        time: 'Khoảng 10–15 phút một buổi thí nghiệm. Game tự lưu trên máy.',
        dare: 'Bạn cân bằng được phản ứng của nhôm mà không cần giấy nháp không?',
        share: {
            question: 'Một nguyên tử O có mấy tay để nắm H',
            topic: 'các nguyên tử ghép thành phân tử',
            subject: 'Khoa học tự nhiên',
        },
        note: 'Hoá chất và lửa chỉ người lớn được dùng. Ở trường thì làm cùng thầy cô, không làm ở nhà.',
    },
    en: {
        title: 'Chip Builds Molecules: a chemistry lab on your phone',
        dek: 'Drag H to O and you have water. Balance 13 real reactions, bring a cup of acid to pH 7 and rank four metals.',
        story: [
            'I had one O atom with two free hands and two H atoms with one hand each. I pulled them close... click! Water.',
            'Since then I see hands looking for each other everywhere.',
            'The scale is the best part. The pans tip back and forth, and when they stand still, the equation is done. Nothing to learn by heart.',
        ],
        steps: [
            'In the building tab, take atoms and drag them together. For one more bond, tap the + on the link.',
            'In reactions, press + and − until both pans balance with the smallest numbers.',
            'Set up flasks for a balanced reaction. They make samples by themselves.',
            'Some flasks need what others make. Copper and aluminium need O₂ from splitting water.',
            'In experiments, bring the acid to pH 7 and put four metals in order from strong to weak.',
        ],
        tips: [
            'Hands: H 1, O 2, N 3, C 4, Cl 1. Know these five numbers and you can build all 8 molecules.',
            'Aluminium with oxygen: O comes in twos on the left and in threes on the right. Think of 6.',
            'One aluminium flask needs 3 water-splitting flasks. Set up the suppliers first.',
            'Near pH 7, switch to single drops. Too far? One drop of acid brings you back.',
            'With 10 flasks you can speed a reaction up three times.',
        ],
        facts: [
            'Heat copper in air and it gets heavier, because oxygen joins it.',
            'Heated limestone leaves lighter quicklime. Nothing is lost: the rest flew away as CO₂ gas.',
            'Aluminium wears an oxide coat only a few nanometres thick, and it protects the metal inside.',
            'Oxygen is about 21% of dry air by volume.',
        ],
        who: 'Best for secondary school students starting chemistry.',
        time: 'About 10–15 minutes a session. The game saves on your device.',
        dare: 'Can you balance the aluminium reaction without scrap paper?',
        share: {
            question: 'How many hands does an O atom have for H',
            topic: 'how atoms join into molecules',
            subject: 'science',
        },
        note: 'Chemicals and fire are for grown-ups only. At school, work with your teacher, and do not try this at home.',
    },
    cards: {
        zh: '把 H 拖到 O 上就有水。配平 13 个真实反应，把酸调到 pH 7。',
        es: 'Acerca H a O y tendrás agua. Ajusta 13 reacciones reales y lleva el ácido a pH 7.',
        hi: 'H को O से मिलाएँ, पानी बन गया। 13 असली अभिक्रियाएँ संतुलित करें और अम्ल को pH 7 पर लाएँ।',
        ar: 'قرّب H من O فتحصل على الماء. وازن 13 تفاعلًا حقيقيًا وأوصل الحمض إلى pH 7.',
        fr: 'Approche H de O et voilà de l’eau. Équilibre 13 vraies réactions et amène l’acide à pH 7.',
        pt: 'Junte H com O e você tem água. Balanceie 13 reações reais e leve o ácido ao pH 7.',
        ru: 'Соедините H и O — вот и вода. Уравняйте 13 реальных реакций и доведите кислоту до pH 7.',
        ja: 'HをOにくっつけると水。本物の反応13個をつり合わせ、酸をpH 7にしよう。',
        ko: 'H를 O에 붙이면 물! 실제 반응 13개의 균형을 맞추고 산을 pH 7로 만들어요.',
        it: 'Avvicina H a O ed ecco l’acqua. Bilancia 13 reazioni vere e porta l’acido a pH 7.',
    },
};

export default article;
