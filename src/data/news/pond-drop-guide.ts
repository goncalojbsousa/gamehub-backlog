import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    draft: true,
    game: 'g9k-pond-drop',
    topic: 'microbes',
    date: '2026-12-23T10:01',
    shots: [
        {
            from: 'docs/screenshots/pond-drop/2-five-minutes-1440x900.webp',
            crop: [312, 80, 700],
            vi: 'Một giọt nước ao nhìn qua kính, với nhiều nhóm sinh vật tí hon cùng sống.',
            en: 'A drop of pond water through the lens, with many tiny living things in it.',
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
            'Đủ 10 đàn thì tiến hoá đặc điểm riêng của nhóm đó, mạnh gấp ba.',
            'Có từ 5 nhóm sinh vật và ít nhất một bào nang thì kết giọt được, rồi mang bào nang sang giọt mới.',
        ],
        tips: [
            'Mỗi đàn thợ săn cần 2 đàn mồi. Trước khi thả thêm trùng giày, nuôi thêm vi khuẩn.',
            'Nhóm bị ăn không thiệt đâu: thợ săn no thì mồi tạo thêm tới 50% sinh khối.',
            'Đổi nước theo nhóm mạnh nhất. Mới chơi thì chọn Lá mục cho vi khuẩn.',
            'Lá rơi mỗi 45 giây. Chạm vào là có ngay phần của 12 giây.',
            'Lắp kính hiển vi sớm, chỉ tốn 60 sinh khối mà ngắm được đúng tỉ lệ thật.',
        ],
        facts: [
            'Trùng giày chỉ là một tế bào nhưng có hàng nghìn lông bơi.',
            'Amip cũng chỉ có một tế bào, vậy mà khi bò có thể dài khoảng 500 micromet, tức nửa milimet.',
            'Khi khô dần, nhiều loài gấu nước co lại và gần như ngừng hoạt động sống để chờ nước.',
            'Thể thực khuẩn là virus của vi khuẩn. Nó nhỏ tới mức phải dùng kính hiển vi điện tử mới thấy.',
        ],
        who: 'Bạn mê khám phá, mê kính hiển vi và thích nhìn mọi thứ lớn dần.',
        time: 'Khoảng 10–20 phút một giọt. Game tự lưu trên máy.',
        dare: 'Trong một giọt nước ao có bao nhiêu bạn đang bơi? Vào soi cùng Chip nhé!',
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
            'With 10 colonies a group can evolve its own trait and becomes three times stronger.',
            'With 5 groups and at least one cyst you can finish the drop and take the cysts to a new one.',
        ],
        tips: [
            'Each hunter colony needs 2 colonies of prey. Grow bacteria before adding paramecia.',
            'Prey do not lose out: when hunters are full, prey make up to 50% more biomass.',
            'Match the water to your strongest group. At the start, choose rotting leaves for the bacteria.',
            'A leaf falls every 45 seconds. Touch it for 12 seconds’ worth of biomass.',
            'Get the microscope early. It costs only 60 biomass and shows true sizes.',
        ],
        facts: [
            'A paramecium is a single cell, yet it has thousands of cilia.',
            'An amoeba is a single cell too, but when creeping it can be about 500 micrometres long, half a millimetre.',
            'As they dry out, many kinds of water bear curl up and almost stop living until water returns.',
            'A bacteriophage is a virus of bacteria. It is so small that only an electron microscope shows it.',
        ],
        who: 'Explorers, microscope fans and anyone who likes to watch things grow.',
        time: 'About 10–20 minutes a drop. The game saves on your device.',
        dare: 'How many tiny swimmers live in one drop of pond water? Come and look with Chip!',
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
