import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-carbon-chain',
    topic: 'chemistry',
    date: '2026-12-23T10:09',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/carbon-chain/news-1-kitchen-1440x900.webp',
            crop: [330, 180, 700],
            vi: 'Căn bếp cuối mẻ đầu: các chuỗi polymer đang chạy, túi, hộp cơm, chai nước và găng tay đã làm xong.',
            en: 'The kitchen at the end of the first batch: polymer chains running, with bag, lunch box, bottle and gloves done.',
        },
        {
            from: 'docs/nghiep-vu/anh/carbon-chain/news-2-bench-1440x900.webp',
            crop: [342, 172, 667],
            vi: 'Bàn nối: isoamyl alcohol, một trong hai chất ghép thành mùi chuối chín.',
            en: 'The bench: isoamyl alcohol, one of the two compounds behind the smell of ripe bananas.',
        },
        {
            from: 'docs/nghiep-vu/anh/carbon-chain/8-mid-game-1440x900-vi.webp',
            crop: [345, 90, 660],
            vi: 'Làng dệt, nơi mở sau này: nhiều chuỗi polymer chạy cùng lúc, quần áo phơi bên dưới.',
            en: 'The weaving village, which opens later: many polymer chains at once, with clothes on the line below.',
        },
    ],
    vi: {
        title: 'Chip Nối Mạch Carbon: từ ba nguyên tử tới áo khoác gió',
        dek: 'Nối 30 chất hữu cơ, xâu thành 10 loại polymer rồi chọn vật liệu làm đồ dùng. Mẹo lấy đủ 30 sao trong một mẻ.',
        story: [
            'Chip ngửi thấy mùi chuối chín. Nhìn quanh không có quả chuối nào! Hoá ra là một chất có tên isoamyl acetate, và trong game bạn tự nối được nó.',
            'Rồi Chip xâu các mắt xích thành mạch dài. Mạch này làm túi, mạch kia làm lốp xe, mạch nọ là tơ tằm.',
            'Cả căn bếp nhà mình, hoá ra toàn là những chuỗi carbon.',
        ],
        steps: [
            'Chạm vào mạch để gắn mắt xích và nhận điểm nối.',
            'Vào "Bàn nối": bấm "Thêm C", chạm liên kết để đổi đơn, đôi, ba, rồi gắn nhóm như –OH, –Cl, –NH₂. Hydrogen tự điền cho đủ.',
            'Nối đúng nguyên liệu thì polymer của nó mở ra. Thêm chuỗi, nó tự chạy và cho điểm.',
            'Vào "Đồ dùng", đọc món đồ cần gì rồi chọn vật liệu. Chọn sai không mất gì.',
            'Đủ 10 chuỗi thì học cách gia công, cũng ở trang "Đồ dùng". Polymer đó cho điểm gấp ba.',
            'Có từ 5 loại polymer thì vào "Mẻ mới", bấm "Kết mẻ này" và nhận hạt tái sinh cho mẻ sau.',
        ],
        tips: [
            'Chất đầu tiên cần nối là propylene: ba carbon, một liên kết đôi ở đầu mạch.',
            'Chọn cách nối đang hợp với polymer mạnh nhất của bạn. Nhóm đang chọn được nhân 1,5.',
            'Căn bếp có bốn món: túi hợp với PE, hộp cơm với PP, chai nước có gas với PET, găng rửa bát với cao su.',
            'Cứ 45 giây có một món đồ cũ trôi qua. Chạm để tái chế.',
            'Muốn có mùi chuối: nối acetic acid và isoamyl alcohol, rồi chọn cả hai ở phần "Ghép hai chất, tách nước".',
        ],
        facts: [
            'Tinh bột và cellulose đều nối từ glucose. Chỉ khác kiểu nối, mà một thứ thành cơm, một thứ thành sợi bông.',
            'Gần một nửa số amino acid trong lõi sợi tơ tằm là glycine, amino acid nhỏ nhất.',
            'Nylon-6,6 có tên như vậy vì hai nguyên liệu của nó, mỗi loại có 6 carbon.',
            'Hộp xốp có hơn chín phần mười thể tích là khí.',
        ],
        who: 'Hợp nhất với các bạn học hoá lớp 11, 12, và bất cứ ai thích lắp ghép.',
        time: 'Khoảng 10–15 phút một mẻ. Game tự lưu trên máy, nghỉ lúc nào cũng được.',
        dare: 'Chip nối được mùi chuối chín chỉ bằng carbon, hydrogen và oxygen. Bạn thử xem!',
        share: {
            question: 'Mùi chuối chín được ghép từ những nguyên tử nào',
            topic: 'chất hữu cơ và polymer',
            subject: 'Hoá học',
        },
        note: 'Các chất trong game chỉ để hiểu cấu tạo, không phải cách pha chế. Không ngửi, không trộn hoá chất, không làm thử ở nhà.',
    },
    en: {
        title: 'Chip Builds Carbon Chains: from three atoms to a windbreaker',
        dek: 'Build 30 organic compounds, string them into 10 polymers and pick the right material. Tips for all 30 stars in one batch.',
        story: [
            'I smelled ripe bananas. No banana anywhere! It was a compound called isoamyl acetate, and in this game you can build it yourself.',
            'Then I strung the pieces into long chains. One makes bags, another makes tyres, another is silk.',
            'It turns out the whole kitchen is full of carbon chains.',
        ],
        steps: [
            'Tap the chain to add links and earn bond points.',
            'Open the bench: add carbons, tap a bond to make it single, double or triple, then attach groups such as –OH, –Cl or –NH₂. Hydrogen fills in by itself.',
            'Build the right starting compound and its polymer opens. Add chains and they run on their own.',
            'In the things tab, read what an object needs and choose a material. A wrong choice costs nothing.',
            'With 10 chains you can learn how the polymer is really shaped, also in the things tab. It then earns three times as much.',
            'With 5 kinds of polymer, open the new batch tab, finish this one and take recycled pellets to the next.',
        ],
        tips: [
            'The first compound you need is propylene: three carbons, one double bond at the end.',
            'Choose the joining method of your strongest polymer. The chosen group earns 1.5 times.',
            'The kitchen has four things: PE suits the bag, PP the lunch box, PET the fizzy drink bottle, rubber the gloves.',
            'Every 45 seconds an old object floats by. Tap it to recycle.',
            'For the banana smell, build acetic acid and isoamyl alcohol, then pick both in the part that joins two and lets water go.',
        ],
        facts: [
            'Starch and cellulose are both built from glucose. Only the joint differs, yet one becomes rice and the other cotton.',
            'Almost half the amino acids in the core of a silk thread are glycine, the smallest one.',
            'Nylon-6,6 has its name because each of its two ingredients has 6 carbons.',
            'More than nine tenths of a foam box is gas.',
        ],
        who: 'Best for students of organic chemistry, and anyone who loves building.',
        time: 'About 10–15 minutes a batch. The game saves on your device, so pause whenever you like.',
        dare: 'Chip built the smell of ripe bananas from carbon, hydrogen and oxygen. Try it!',
        share: {
            question: 'Which atoms make the smell of ripe bananas',
            topic: 'organic compounds and polymers',
            subject: 'chemistry',
        },
        note: 'The compounds are only there to understand structure, not to be mixed for real. Never smell or mix chemicals, and do not try this at home.',
    },
    cards: {
        zh: '搭出 30 种有机物，串成 10 种聚合物，再选对材料做日用品。',
        es: 'Construye 30 compuestos orgánicos, forma 10 polímeros y elige el material adecuado.',
        hi: '30 कार्बनिक यौगिक बनाएँ, 10 पॉलिमर जोड़ें और सही सामग्री चुनें।',
        ar: 'ابنِ 30 مركبًا عضويًا وكوّن 10 بوليمرات واختر المادة المناسبة.',
        fr: 'Construis 30 composés organiques, forme 10 polymères et choisis le bon matériau.',
        pt: 'Monte 30 compostos orgânicos, forme 10 polímeros e escolha o material certo.',
        ru: 'Соберите 30 органических веществ, 10 полимеров и выберите нужный материал.',
        ja: '30の有機化合物を作り、10のポリマーにつなげて、ぴったりの材料を選ぼう。',
        ko: '유기 화합물 30가지를 만들고 고분자 10가지로 이어 알맞은 재료를 골라요.',
        it: 'Costruisci 30 composti organici, forma 10 polimeri e scegli il materiale giusto.',
    },
};

export default article;
