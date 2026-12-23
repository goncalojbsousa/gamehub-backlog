import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    draft: true,
    game: 'g9k-heart-beat',
    topic: 'body',
    date: '2026-12-23T10:05',
    chipOnCover: 'shown',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/heart-beat/2-middle-1440x900-vi.webp',
            crop: [90, 70, 760],
            vi: 'Hồng cầu chạy từ phổi qua tim tới não, ruột, cơ bắp và da.',
            en: 'Red cells running from the lungs through the heart to the brain, gut, muscles and skin.',
        },
    ],
    vi: {
        title: 'Chip Hoà Cùng Nhịp Đập: chỉnh nhịp tim cho cả cơ thể đủ O₂',
        dek: 'Lúc nghỉ, lúc đi nhanh, lúc đá bóng: tim và phổi cần nhịp khác nhau. Mẹo tìm chỗ nghẽn và lấy đủ 30 sao.',
        story: [
            'Bạn đặt tay lên ngực xem. Thình thịch! Trong lúc bạn đọc câu này, tim đã làm việc mấy nhịp rồi.',
            'Chip đi theo Bé Hồng, một hồng cầu má tròn, chở O₂ khắp nơi. Bé qua bốn ngăn tim, lên phổi, rồi chạy xuống tận cơ bắp.',
            'Khó nhất là lúc đá bóng. Cơ bắp đòi gấp mười lần, còn Chip thì cuống lên kéo hai thanh nhịp.',
        ],
        steps: [
            'Chạm vào tim để giúp tim đập. Chạm đúng lúc tim đập thì được gấp đôi.',
            'Kéo hai thanh Nhịp tim và Nhịp thở vào vùng xanh.',
            'Xem bốn con số Cần, Phổi, Hồng cầu, Tim. Số nào nhỏ hơn "Cần" thì nâng cấp phần đó.',
            'Mở mạng mao mạch cho não, ruột, cơ bắp, da, thận và cơ tim.',
            'Đổi hoạt động: Nghỉ, Đi nhanh, Đá bóng. Mỗi lần đổi, vùng xanh cũng đổi.',
            'Mở mạng cho 4 cơ quan thì khép lại ngày được.',
        ],
        tips: [
            'Đổi hoạt động xong thì chỉnh hai thanh nhịp ngay, trước khi làm việc khác.',
            'Mọi nơi đủ O₂ thì năng lượng nhân 1,25. Vì vậy vá chỗ nghẽn trước, mở mạng mới sau.',
            'Đá bóng khoảng 75 giây thì cơ bắp mệt. Cho nghỉ chừng 25 giây rồi đá tiếp.',
            'Hồng cầu già đi qua thì chạm vào. Bạn ấy đợi bạn, không cần vội.',
            '"Đi cùng Bé Hồng" cho 3 sao. Chọn sai ngăn thì van đóng, thử lại là được.',
        ],
        facts: [
            'Máu luôn màu đỏ: đỏ tươi khi nhiều O₂, đỏ sẫm khi ít O₂.',
            'Một hồng cầu sống khoảng 120 ngày, và cơ thể làm ra hơn 2 triệu hồng cầu mỗi giây.',
            'Não chỉ khoảng 2% cân nặng nhưng dùng khoảng 20% lượng O₂ lúc nghỉ.',
            'Khi vận động hết sức, máu tới cơ bắp tăng khoảng 10 lần.',
        ],
        who: 'Các bạn học Khoa học tự nhiên lớp 8, các bạn mê thể thao và cả nhà.',
        time: 'Khoảng 10–15 phút một ngày trong game. Game tự lưu trên máy.',
        dare: 'Tim, phổi và 6 cơ quan đang đợi. Bạn giữ nhịp khi đá bóng được bao lâu?',
        note: 'Các nhịp trong game là số ước lượng để chơi, không dùng để tự đo sức khoẻ.',
    },
    en: {
        title: 'Chip in Tune with the Heartbeat: enough O₂ for the whole body',
        dek: 'Resting, walking, playing football: heart and lungs need a different rhythm each time. Tips to find the bottleneck.',
        story: [
            'Put a hand on your chest. Thump, thump! Your heart has worked several beats while you read this line.',
            'I followed a round-cheeked little red cell as it carried O₂ around: four heart chambers, the lungs, then all the way to the muscles.',
            'Football is the hard part. The muscles want ten times more, and I scramble for both sliders.',
        ],
        steps: [
            'Tap the heart to help it beat. Tap right on the beat for double.',
            'Move heart rate and breathing into the green zones.',
            'Compare the numbers Need, Lungs, Red cells and Heart. Improve whichever is below Need.',
            'Open capillary networks for the brain, gut, muscles, skin, kidneys and heart muscle.',
            'Switch between Rest, Brisk walk and Football. The green zones move each time.',
            'With networks for 4 organs you can close the day.',
        ],
        tips: [
            'After changing the activity, set both sliders before anything else.',
            'With enough O₂ everywhere you earn 1.25 times. Fix the bottleneck first, open networks later.',
            'After about 75 seconds of football the muscles tire. Rest for about 25, then play on.',
            'Tap the old red cell when it passes. It waits for you, so take your time.',
            'The trip with the little red cell gives 3 stars. Choose the wrong chamber and a valve closes, so just try again.',
        ],
        facts: [
            'Human blood is always red: bright with much O₂, dark with little.',
            'A red cell lives about 120 days, and the body makes more than 2 million of them every second.',
            'The brain is only about 2% of body weight but uses about 20% of the O₂ at rest.',
            'During all-out exercise, blood flow to the muscles rises about 10 times.',
        ],
        who: 'Students learning about the body, sports fans and the whole family.',
        time: 'About 10–15 minutes for one day in the game. It saves on your device.',
        dare: 'Heart, lungs and 6 organs are waiting. How long can you keep the rhythm at football?',
        note: 'The rates in the game are estimates for play. Do not use them to check your health.',
    },
    cards: {
        zh: '休息、快走、踢球时，心和肺需要不同的节奏。找出瓶颈！',
        es: 'Descansar, caminar o jugar al fútbol: corazón y pulmones cambian de ritmo. ¡Halla el cuello de botella!',
        hi: 'आराम, तेज़ चाल, फ़ुटबॉल: हर बार दिल और फेफड़ों की लय अलग। रुकावट ढूँढें!',
        ar: 'الراحة والمشي وكرة القدم: لكل منها إيقاع مختلف للقلب والرئتين. جد نقطة الاختناق!',
        fr: 'Repos, marche, football : cœur et poumons changent de rythme. Trouve le goulot !',
        pt: 'Descanso, caminhada, futebol: coração e pulmões mudam de ritmo. Ache o gargalo!',
        ru: 'Отдых, ходьба, футбол: сердцу и лёгким нужен разный ритм. Найдите узкое место!',
        ja: '休む、早歩き、サッカー。心臓と肺のリズムは毎回ちがう。つまりを見つけよう。',
        ko: '쉬기, 빨리 걷기, 축구. 심장과 폐의 리듬이 달라요. 막힌 곳을 찾아봐요!',
        it: 'Riposo, camminata, calcio: cuore e polmoni cambiano ritmo. Trova la strozzatura!',
    },
};

export default article;
