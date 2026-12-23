import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-forest-reveal',
    topic: 'puzzle',
    date: '2026-12-23T13:30',
    chipOnCover: 'shown',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/forest-reveal/guide-1-dots-1440x900.webp',
            crop: [160, 100, 790],
            vi: 'Tranh 1 của Rừng: còn ba chấm cam ở chân nữa là xong. Bạn thấy trái tim nào chưa?',
            en: 'Forest picture 1: three orange dots left on the legs. Have you spotted a heart yet?',
        },
        {
            from: 'docs/nghiep-vu/anh/forest-reveal/guide-2-materials-1440x900.webp',
            crop: [160, 110, 780],
            vi: 'Chương Phủ chất liệu: đang chọn quả cầu Tuyết, còn ba chấm bông tuyết.',
            en: 'The materials chapter: the snow orb is picked, with three snowflake dots to go.',
        },
        {
            from: 'docs/nghiep-vu/anh/forest-reveal/guide-3-carp-1440x900.webp',
            crop: [160, 100, 790],
            vi: 'Chương Sông: tô xong thì cá chép hiện ra giữa những đường sóng.',
            en: 'The river chapter: when the colouring is done, a carp appears among the waves.',
        },
    ],
    vi: {
        title: 'Chip Tô Rừng: tô theo chấm, con gì đang trốn trong tranh?',
        dek: 'Tô mọi vùng có chấm cam, một con vật sẽ hiện ra giữa lá và sóng. Mẹo tô nhanh, không lỗi và tìm đủ hai trái tim.',
        story: [
            'Chip mở một trang giấy, thấy toàn thân cây với lá. Chỉ có mấy chấm cam nho nhỏ nằm im re.',
            'Tô một chấm, hai chấm... Ơ, cái đuôi! Tô thêm chút nữa thì có hai cái tai nhọn hoắt.',
            'Hoá ra con vật trốn trong rừng là... Chip! Chip tự tìm ra chính mình, cười muốn lăn ra đất.',
        ],
        steps: [
            'Chạm vào vùng có chấm cam để tô. Vùng không có chấm thì để trắng.',
            'Giữ và kéo qua nhiều chấm để tô liền một mạch.',
            'Tô nhầm ý thì chạm lại vùng đã tô để bỏ tô.',
            'Hết chấm là con vật hiện ra, kèm một câu chuyện thật về nó.',
            'Tìm 2 hình trái tim giấu trong hoa văn. Muốn đi tiếp luôn thì bấm "Bỏ qua tim".',
            'Bấm "Chọn tranh" để đổi tranh, hoặc "Tranh của ngày" để chơi cùng một tranh với mọi người.',
        ],
        tips: [
            'Kéo thay vì chạm từng chấm. Kéo chỉ tô vùng có chấm nên không lo bị lỗi.',
            'Chạm nhầm vùng không chấm bị cộng 5 giây. Mảnh nào bé quá thì nhìn kỹ chấm rồi hãy chạm.',
            'Trong rừng, trái tim trông như một chiếc lá hình tim có cuống. Ở biển thì tìm trong đám bọt nước.',
            'Tìm mãi chưa ra? Cứ nhìn tiếp một lúc, sẽ có vòng mờ hiện gần một trái tim.',
            'Chương "Phủ chất liệu": chọn quả cầu Gỗ, Đá hay Tuyết trước, rồi mới chạm chấm có hình giống vậy.',
        ],
        facts: [
            'Cáo đỏ nghe được tiếng chuột sột soạt dưới lớp tuyết dày rồi nhảy vồ đúng chỗ.',
            'Sóc chôn hạt để dành cho mùa đông. Hạt nào quên đào lên có thể mọc thành cây mới.',
            'Bướm nếm vị bằng chân, vì các cơ quan cảm nhận vị nằm ở bàn chân.',
            'Bạch tuộc có ba quả tim và máu màu xanh lam.',
        ],
        who: 'Bạn nhỏ thích tô màu và con vật, cả người lớn muốn thư giãn một lát.',
        time: 'Khoảng 1–2 phút một tranh. Có 24 tranh và thêm 6 tranh phủ chất liệu.',
        dare: 'Chip giấu hai trái tim trong tranh đầu tiên của Rừng. Bạn tìm ra cả hai không?',
        share: {
            question: 'Con gì đang trốn giữa lá và sóng',
            topic: 'cách quan sát thật kỹ',
        },
    },
    en: {
        title: 'Chip Forest Reveal: colour the dots, who is hiding?',
        dek: 'Colour every area with an orange dot and an animal appears among leaves and waves. Tips for clean colouring and both hearts.',
        story: [
            'I opened a page and saw nothing but tree trunks and leaves. Only a few small orange dots sat there, very quiet.',
            'One dot, two dots... hey, a tail! A little more, and there were two pointy ears.',
            'The animal hiding in the forest was... me! I had found myself, and I laughed until I rolled on the ground.',
        ],
        steps: [
            'Tap an area with an orange dot to colour it. Leave areas without a dot white.',
            'Hold and drag across several dots to colour them in one go.',
            'Changed your mind? Tap a coloured area again to clear it.',
            'When no dots are left the animal appears, with a true fact about it.',
            'Find the 2 heart shapes hidden in the pattern. To move on right away, press "Skip hearts".',
            'Press "Pictures" to pick another one, or "Picture of the day" to play the same picture as everyone else.',
        ],
        tips: [
            'Drag instead of tapping dot by dot. Dragging only colours areas with a dot, so you cannot slip.',
            'Tapping an area without a dot adds 5 seconds. If a piece is tiny, look for its dot before you tap.',
            'In the forest, a heart looks like a heart-shaped leaf with a stem. In the sea, search among the bubbles.',
            'Still looking? Give it a little time, and a faint ring shows up near one of the hearts.',
            'In the materials chapter, pick the wood, stone or snow orb first, then tap the dots with the same shape.',
        ],
        facts: [
            'A red fox can hear a mouse moving under deep snow, then pounce on the very spot.',
            'Squirrels bury nuts for winter. The ones they forget can grow into new trees.',
            'Butterflies taste with their feet, because that is where their taste sensors are.',
            'An octopus has three hearts and blue blood.',
        ],
        who: 'Children who love colouring and animals, and grown-ups who want a calm moment.',
        time: 'About 1–2 minutes a picture. There are 24 pictures and 6 more with materials.',
        dare: 'I hid two hearts in the very first forest picture. Can you find both?',
        share: {
            question: 'Who is hiding among the leaves and waves',
            topic: 'how to look closely',
        },
    },
    cards: {
        zh: '给有橙色圆点的区域上色，小动物就会出现，再找出两颗藏起来的爱心。',
        es: 'Colorea las zonas con punto naranja, descubre el animal y busca los dos corazones escondidos.',
        hi: 'नारंगी बिंदु वाले हिस्से रंगें, छिपा जानवर दिखेगा, फिर दो छिपे दिल खोजें।',
        ar: 'لوّن المناطق ذات النقطة البرتقالية ليظهر الحيوان، ثم ابحث عن القلبين المخفيين.',
        fr: 'Colorie les zones à point orange, découvre l’animal puis trouve les deux cœurs cachés.',
        pt: 'Pinte as áreas com ponto laranja, descubra o animal e ache os dois corações escondidos.',
        ru: 'Закрасьте участки с оранжевой точкой, увидьте зверя и найдите два спрятанных сердечка.',
        ja: 'オレンジの点がある所をぬると動物が登場。かくれたハート2つも見つけよう。',
        ko: '주황 점이 있는 칸을 칠하면 동물이 나타나요. 숨은 하트 두 개도 찾아보세요.',
        it: 'Colora le zone con il punto arancione, scopri l’animale e trova i due cuori nascosti.',
    },
};

export default article;
