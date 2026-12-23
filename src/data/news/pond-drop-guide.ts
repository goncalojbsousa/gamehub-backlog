import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-pond-drop',
    topic: 'microbes',
    date: '2026-12-23T10:01',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/pond-drop/news-1-first-drop-1440x900.webp',
            crop: [330, 110, 700],
            vi: 'Giọt nước ao sau bảy phút: vi khuẩn, tảo lục, trùng giày, vi khuẩn lam và một chiếc lá vừa rơi.',
            en: 'The drop after seven minutes: bacteria, green algae, paramecia, cyanobacteria and a leaf that has just fallen.',
        },
        {
            from: 'docs/nghiep-vu/anh/pond-drop/news-2-scope-40-1440x900.webp',
            crop: [330, 145, 700],
            vi: 'Kính ×40, đúng tỉ lệ thật: amip màu hồng to hơn hẳn trùng giày màu xanh.',
            en: 'The ×40 lens, true to scale: pink amoebae are much bigger than blue paramecia.',
        },
        {
            from: 'docs/nghiep-vu/anh/pond-drop/news-3-scope-400-1440x900.webp',
            crop: [330, 145, 700],
            vi: 'Kính ×400: trùng roi xanh và tảo lục hiện rõ, còn vi khuẩn chỉ là những que nhỏ xíu.',
            en: 'The ×400 lens: Euglena and green algae are clear, while bacteria are only tiny rods.',
        },
    ],
    vi: {
        title: 'Chip Soi Giọt Nước Màu: nuôi cả một thế giới trong một giọt nước ao',
        dek: 'Vi khuẩn, trùng giày, amip, gấu nước cùng sống trong một giọt nước. Mẹo giữ thợ săn no bụng để lưới thức ăn chạy tốt.',
        story: [
            'Chip nhỏ một giọt nước ao lên kính. Nhìn bằng mắt thì trong veo. Nhìn qua kính thì... ồ, đông như chợ!',
            'Bạn trùng giày lướt qua, amip bò chậm rì, tảo lục bơi bằng hai cái roi bé xíu.',
            'Chip thả thật nhiều thợ săn cho oai. Ai ngờ mồi ít quá, các bạn ấy đứng ngẩn ra. Cân bằng mới là bí quyết!',
        ],
        steps: [
            'Chạm vào giọt nước để nhỏ dưỡng chất và nhận sinh khối.',
            'Dùng sinh khối nuôi thêm vi khuẩn, rồi thả dần tảo lục, trùng giày và các nhóm khác.',
            'Chọn Nắng, Lá mục hoặc Nhiều oxy. Nhóm hợp nước được nhân 1,5.',
            'Nhóm nào đủ 10 đàn thì vào "Tiến hoá" mua đặc điểm riêng, nhóm đó mạnh gấp ba.',
            'Có từ 5 nhóm sinh vật và ít nhất một bào nang thì vào "Giọt mới", bấm "Kết giọt này" và mang bào nang sang giọt sau.',
        ],
        tips: [
            'Mỗi đàn thợ săn cần 2 đàn mồi. Trùng giày và thể thực khuẩn cùng cần vi khuẩn, nên hãy nuôi vi khuẩn đủ cho cả hai.',
            'Nhóm bị ăn không thiệt đâu: thợ săn no thì mồi tạo thêm tới 50% sinh khối.',
            'Đổi nước theo nhóm mạnh nhất. Mới chơi thì chọn Lá mục cho vi khuẩn.',
            'Lá rơi mỗi 45 giây. Chạm vào là có ngay phần của 12 giây.',
            'Lắp kính hiển vi sớm trong tab "Tiến hoá". Nấc đầu chỉ tốn 60 sinh khối mà ngắm được đúng tỉ lệ thật.',
        ],
        facts: [
            'Trùng giày chỉ là một tế bào nhưng có hàng nghìn lông bơi.',
            'Amip cũng chỉ có một tế bào, vậy mà khi bò có thể dài khoảng 500 micromet, tức nửa milimet.',
            'Khi khô dần, nhiều loài gấu nước co lại và gần như ngừng hoạt động sống để chờ nước.',
            'Thể thực khuẩn là virus của vi khuẩn. Nó nhỏ tới mức phải dùng kính hiển vi điện tử mới thấy rõ hình.',
        ],
        who: 'Bạn mê khám phá, mê kính hiển vi và thích nhìn mọi thứ lớn dần.',
        time: 'Khoảng 10–20 phút một giọt. Game tự lưu trên máy.',
        dare: 'Trong một giọt nước ao có bao nhiêu bạn đang bơi? Vào soi cùng Chip nhé!',
        share: {
            question: 'Trong một giọt nước ao có những ai đang bơi',
            topic: 'lưới thức ăn trong một giọt nước',
            subject: 'Sinh học',
        },
    },
    en: {
        title: 'Chip and the Colorful Drop: a whole world in one drop of pond water',
        dek: 'Bacteria, paramecia, amoebae and water bears share one drop. Tips for keeping the hunters fed and the food web humming.',
        story: [
            'I put a drop of pond water under the lens. To the eye it was clear. Under the lens... as busy as a market!',
            'A paramecium glided by, an amoeba crept along, green algae swam with two tiny whips.',
            'I added lots of hunters to look impressive. But there was too little to eat, and they just stood there. Balance is the secret!',
        ],
        steps: [
            'Tap the drop to feed it and get biomass.',
            'Spend biomass on more bacteria, then add green algae, paramecia and the others.',
            'Choose sunlight, rotting leaves or extra oxygen. Groups that like it earn 1.5 times.',
            'With 10 colonies, open the evolve tab and buy a group its own trait. It becomes three times stronger.',
            'With 5 groups and at least one cyst, open the new drop tab, finish this drop and take the cysts along.',
        ],
        tips: [
            'Each hunter colony needs 2 colonies of prey. Paramecia and phages both need bacteria, so grow enough for the two of them.',
            'Prey do not lose out: when hunters are full, prey make up to 50% more biomass.',
            'Match the water to your strongest group. At the start, choose rotting leaves for the bacteria.',
            'A leaf falls every 45 seconds. Touch it for 12 seconds’ worth of biomass.',
            'Get the microscope early, in the evolve tab. The first lens costs only 60 biomass and shows true sizes.',
        ],
        facts: [
            'A paramecium is a single cell, yet it has thousands of cilia.',
            'An amoeba is a single cell too, but when creeping it can be about 500 micrometres long, half a millimetre.',
            'As they dry out, many kinds of water bear curl up and almost stop living until water returns.',
            'A bacteriophage is a virus of bacteria. It is so small that it takes an electron microscope to see its shape.',
        ],
        who: 'Explorers, microscope fans and anyone who likes to watch things grow.',
        time: 'About 10–20 minutes a drop. The game saves on your device.',
        dare: 'How many tiny swimmers live in one drop of pond water? Come and look with Chip!',
        share: {
            question: 'Who is swimming in a single drop of pond water',
            topic: 'the food web in a drop of water',
            subject: 'biology',
        },
    },
    cards: {
        zh: '细菌、草履虫、变形虫和水熊虫同住一滴池水。让猎手吃饱，保持平衡。',
        es: 'Bacterias, paramecios, amebas y tardígrados en una gota. Mantén alimentados a los cazadores.',
        hi: 'बैक्टीरिया, पैरामीशियम, अमीबा और जलभालू एक बूँद में। शिकारियों का पेट भरा रखें।',
        ar: 'بكتيريا وبراميسيوم وأميبا ودببة ماء في قطرة واحدة. أبقِ الصيادين شبعانين.',
        fr: 'Bactéries, paramécies, amibes et tardigrades dans une goutte. Garde les chasseurs bien nourris.',
        pt: 'Bactérias, paramécios, amebas e tardígrados numa gota. Mantenha os caçadores alimentados.',
        ru: 'Бактерии, инфузории, амёбы и тихоходки в одной капле. Следите, чтобы охотникам хватало еды.',
        ja: '細菌、ゾウリムシ、アメーバ、クマムシが一滴の中に。狩りをする仲間を満腹にしよう。',
        ko: '세균, 짚신벌레, 아메바, 물곰이 물 한 방울에. 사냥꾼의 먹이를 넉넉히 해 주세요.',
        it: 'Batteri, parameci, amebe e tardigradi in una goccia. Tieni sazi i cacciatori.',
    },
};

export default article;
