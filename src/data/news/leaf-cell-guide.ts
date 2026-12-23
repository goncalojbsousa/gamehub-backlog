import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-leaf-cell',
    topic: 'plants',
    date: '2026-12-23T10:02',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/leaf-cell/2-middle-vi-1440x900.webp',
            crop: [325, 105, 690],
            vi: 'Tế bào lá ban ngày: lục lạp quanh vách, nhân màu tím, không bào màu xanh ở giữa.',
            en: 'A leaf cell by day: chloroplasts along the wall, a purple nucleus and a blue vacuole in the middle.',
        },
        {
            from: 'docs/nghiep-vu/anh/leaf-cell/news-2-night-1440x900.webp',
            crop: [325, 95, 700],
            vi: 'Ban đêm lục lạp nghỉ, tế bào sống nhờ tinh bột đã cất. Một phân tử CO₂ đang chờ ngoài màng.',
            en: 'At night the chloroplasts rest and the cell lives on its starch. A CO₂ molecule waits outside.',
        },
        {
            from: 'docs/nghiep-vu/anh/leaf-cell/news-3-metaphase-1440x900.webp',
            crop: [360, 90, 720],
            vi: 'Kì giữa: chạm từng nhiễm sắc thể để xếp thành hàng, không cần vội.',
            en: 'Metaphase: tap each chromosome to line it up. Take your time.',
        },
    ],
    vi: {
        title: 'Chip Thăm Tế Bào Lá: tìm chỗ nghẽn, rồi tự tay chia tế bào',
        dek: 'Bên trong chiếc lá có cả một dây chuyền: đường, ATP, protein, gửi đi. Mẹo nới đúng chỗ nghẽn và lấy trọn 30 sao.',
        story: [
            'Chip thu nhỏ lại, chui tọt vào một chiếc lá. Trong này đông vui lắm! Lục lạp xanh mướt phơi nắng, ty thể chạy lăng xăng.',
            'Trời tối, lục lạp ngủ. Chip lo quá: không có nắng thì lấy gì mà ăn? Hoá ra ban ngày các bạn ấy đã cất sẵn tinh bột rồi. Khéo ghê!',
            'Cuối buổi, Chip được chạm tay xếp từng nhiễm sắc thể, và một tế bào thành hai.',
        ],
        steps: [
            'Chạm vào tế bào để đưa nước, CO₂ và khoáng vào. Bạn có thêm protein ngay.',
            'Nhìn dây chuyền Đường → ATP → Protein → Gửi đi. Chỗ có chữ "Nghẽn" là chỗ cần dựng thêm.',
            'Chạm vào phân tử đang chờ ngoài màng để đưa vào.',
            'Đủ số lượng thì sang "Enzyme" để nâng cấp, bước đó nhanh gấp ba.',
            'Khi qua hết G1, S, G2, vào "Phân chia" và tự tay chia tế bào. Không tính giờ, không thua được.',
        ],
        tips: [
            'Đừng dựng thêm thứ đang ghi "Đang đủ rộng". Cả dây chuyền chỉ nhanh bằng bước hẹp nhất.',
            'Một ngày trong tế bào dài 80 giây. Dựng nhiều lục lạp trước khi trời tối để có tinh bột dùng ban đêm.',
            'Mốc 10 và 25 của mỗi bộ phận làm nó nhanh hơn hẳn. Còn thiếu một, hai chiếc thì đợi mua cho tới mốc.',
            'Không bào lớn thì dựng mọi thứ rẻ hơn.',
        ],
        facts: [
            'Trong ribosome, chỗ nối các axit amin lại với nhau làm bằng RNA.',
            'Một tế bào lá non có khoảng hai mươi lục lạp, tế bào trưởng thành có thể có khoảng một trăm.',
            'Ban đêm, cây Arabidopsis dùng dần tinh bột đã cất, tới sáng thì hết khoảng 95%.',
            'Lá cũng hô hấp, cả khi trời sáng.',
        ],
        who: 'Rất hợp với các bạn học Sinh lớp 10. Bạn nhỏ hơn vẫn chăm tế bào ngon lành.',
        time: 'Khoảng 10–15 phút một tế bào. Game tự lưu trên máy.',
        dare: 'Tế bào lá của Chip vừa chia đôi. Bạn chia được mấy tế bào?',
        share: {
            question: 'Trời tối, không còn nắng, tế bào lá lấy gì mà ăn',
            topic: 'bên trong một tế bào lá',
            subject: 'Sinh học',
        },
    },
    en: {
        title: 'Chip Visits a Leaf Cell: find the bottleneck, then divide the cell',
        dek: 'Inside a leaf there is a whole production line: sugar, ATP, protein, shipping. Tips for widening the right step and all 30 stars.',
        story: [
            'I shrank and slipped into a leaf. It is lively in here! Green chloroplasts sunbathe and mitochondria rush about.',
            'Night fell and the chloroplasts slept. No sun, so what do we eat? It turns out they had put starch away during the day. Clever!',
            'At the end I lined up the chromosomes by hand, and one cell became two.',
        ],
        steps: [
            'Tap the cell to bring in water, CO₂ and minerals. You get protein at once.',
            'Watch the line Sugar → ATP → Protein → Shipping. The step marked “Stuck” needs more parts.',
            'Tap the molecule waiting outside the membrane to let it in.',
            'With enough parts, open enzymes and make that step three times faster.',
            'After G1, S and G2, open division and divide the cell by hand. No timer, and you cannot lose.',
        ],
        tips: [
            'Do not add parts to a step that is already wide enough. The line is only as fast as its narrowest step.',
            'A day in the cell lasts 80 seconds. Add chloroplasts before dark, so there is starch for the night.',
            'Reaching 10 and 25 of a part makes it much faster. One or two short? Save up for the milestone.',
            'A bigger vacuole makes everything cheaper to build.',
        ],
        facts: [
            'In a ribosome, the spot that joins amino acids is made of RNA.',
            'A young leaf cell has about twenty chloroplasts, a grown one can have about a hundred.',
            'At night the plant Arabidopsis uses its starch steadily, and about 95% is gone by dawn.',
            'Leaves respire too, even in daylight.',
        ],
        who: 'Great for students of cell biology. Younger players can look after a cell just as well.',
        time: 'About 10–15 minutes a cell. The game saves on your device.',
        dare: 'Chip’s leaf cell just divided. How many cells can you make?',
        share: {
            question: 'When the sun goes down, what does a leaf cell eat',
            topic: 'the inside of a leaf cell',
            subject: 'biology',
        },
    },
    cards: {
        zh: '叶子里有一条生产线：糖、ATP、蛋白质、运输。找出瓶颈，再亲手分裂细胞。',
        es: 'En la hoja hay una cadena: azúcar, ATP, proteína y envío. Ensancha el paso estrecho y divide la célula.',
        hi: 'पत्ती के भीतर एक उत्पादन लाइन है: शर्करा, ATP, प्रोटीन। रुकावट खोलें और कोशिका बाँटें।',
        ar: 'داخل الورقة خط إنتاج: سكر وATP وبروتين. وسّع الخطوة الضيقة ثم اقسم الخلية بيدك.',
        fr: 'Dans la feuille, une chaîne : sucre, ATP, protéine, envoi. Élargis l’étape étroite et divise la cellule.',
        pt: 'Na folha há uma linha: açúcar, ATP, proteína, envio. Alargue o ponto estreito e divida a célula.',
        ru: 'Внутри листа целый конвейер: сахар, АТФ, белок. Расширьте узкое место и разделите клетку.',
        ja: '葉の中には生産ラインがある。糖、ATP、タンパク質。つまりを広げ、細胞を分けよう。',
        ko: '잎 속에는 생산 라인이 있어요. 당, ATP, 단백질. 막힌 곳을 넓히고 세포를 나눠요.',
        it: 'Nella foglia c’è una catena: zucchero, ATP, proteine. Allarga il punto stretto e dividi la cellula.',
    },
};

export default article;
