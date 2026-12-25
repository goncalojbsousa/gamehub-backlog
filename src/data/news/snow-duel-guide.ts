import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-dau-phao-tuyet',
    topic: 'arcade',
    date: '2026-12-23T14:04',
    twoPlayers: true,
    shots: [
        {
            from: 'docs/nghiep-vu/anh/snow-duel/2-aim-1440x900.webp',
            crop: [90, 60, 640],
            vi: 'Kéo để ngắm: đường chấm cho thấy bóng tuyết sẽ bay thế nào.',
            en: 'Drag to aim: the dots show how your snowball will fly.',
        },
        {
            from: 'docs/nghiep-vu/anh/snow-duel/3-giant-1440x900.webp',
            crop: [840, 80, 600],
            vi: '"Khổng lồ" bung cực to. Cú này làm người tuyết bên kia mất 66 độ ấm.',
            en: 'The Giant ball bursts wide. This one took 66 warmth from the other snowman.',
        },
        {
            from: 'docs/nghiep-vu/anh/snow-duel/4-two-players-1440x900.webp',
            crop: [760, 50, 660],
            vi: 'Hai người chung máy ở Khe Tuần Lộc: Đỏ vừa ném xong, giờ tới lượt Xanh ngắm.',
            en: 'Two players on one device at Reindeer Gap: Red has thrown, now Green takes aim.',
        },
    ],
    vi: {
        title: 'Đấu pháo tuyết: canh góc, canh gió, rồi ném!',
        dek: 'Hai người tuyết, một thung lũng và sáu kiểu ném. Mẹo ngắm trúng qua đồi, đấu với máy hoặc hai người chung máy.',
        story: [
            'Chip đắp một bạn người tuyết quàng khăn đỏ. Bên kia đồi, ai đó đắp một bạn quàng khăn xanh. Thế là có trận ném tuyết!',
            'Quả đầu của Chip bay vèo... rồi rơi tõm xuống thung lũng. Quả thứ hai thì gió thổi lệch đi đâu mất.',
            'Tới quả thứ ba Chip mới chịu nhìn mũi tên gió. Bụp! Bạn khăn xanh rùng mình: "Brrr!". Cả hai bạn cùng cười.',
        ],
        steps: [
            'Chọn "Đấu với": máy mức Dễ, Vừa, Khó, hoặc "2 người" chung máy. Chọn thêm một đồi tuyết rồi bấm "Bắt đầu".',
            'Kéo trên sân để ngắm. Muốn chỉnh từng chút thì bấm − và + ở ô "Góc" và "Lực".',
            'Nhìn mũi tên gió ở phía trên. Số càng lớn thì bóng tuyết bị đẩy lệch càng nhiều.',
            'Chọn kiểu ném ở hàng dưới. "Bóng tuyết" thì vô hạn, năm kiểu còn lại có hạn.',
            'Bấm "Ném!" rồi nhường lượt. Ai hết độ ấm trước là lạnh cóng và thua.',
        ],
        tips: [
            'Góc và lực của lượt trước được giữ lại. Ném hụt thì chỉ sửa một chút từ đó, đừng ngắm lại từ đầu.',
            'Mỗi lượt gió chỉ đổi một ít, nên cú vừa trúng thường vẫn gần đúng ở lượt sau.',
            '"Ngắm xa" hiện trọn đường bay và có ba lần. Bật lên, chỉnh cho trúng rồi tắt đi trước khi ném thì chưa mất lần nào.',
            '"Khổng lồ" bung rất rộng, rơi gần cũng đủ lạnh. Để dành nó cho lúc khó ngắm trúng.',
            'Muốn điểm cao thì thắng bằng ít cú ném và giữ mình còn ấm. Thắng máy mức Khó được nhiều điểm nền hơn.',
        ],
        facts: [
            'Nếu không có gió và không khí cản, vật ném đi vẽ một đường cong tên là parabol. Đường chấm trong game cong như thế.',
            'Trên đất phẳng và không có lực cản, góc 45° cho cú ném xa nhất. Hai bên cao thấp khác nhau, hay có gió, thì góc tốt nhất thay đổi.',
            'Tuyết hơi ẩm dễ nắn thành bóng hơn tuyết khô và rất lạnh, vì chút nước giúp các hạt tuyết dính vào nhau.',
        ],
        who: 'Từ bạn nhỏ biết chỉnh số tới ông bà. Chế độ hai người chung máy hợp lúc cả nhà ngồi quây quần.',
        time: 'Vài phút một ván.',
        dare: 'Chip thắng máy mức Dễ sau bốn cú ném. Bạn cần mấy cú?',
        share: {
            question: 'Gió đang thổi, bạn chỉnh góc nào để ném trúng qua đồi',
            topic: 'góc ném và sức gió',
        },
    },
    en: {
        title: 'Snowball Duel: read the angle, read the wind, throw!',
        dek: 'Two snowmen, one valley and six kinds of throw. Tips for hitting over the hills, against the CPU or a friend beside you.',
        story: [
            'I built a snowman with a red scarf. Across the valley somebody built one with a green scarf. So we had a snowball fight!',
            'My first ball flew off... and dropped into the valley. The wind carried my second one who knows where.',
            'On the third I finally looked at the wind arrow. Poof! The green one shivered: "Brrr!" And we both laughed.',
        ],
        steps: [
            'Under Play against, pick the CPU on Easy, Medium or Hard, or 2 players on one device. Choose a snow hill and press Start.',
            'Drag on the field to aim. For small changes, press − and + on Angle and Power.',
            'Look at the wind arrow at the top. The bigger the number, the more it pushes your snowball.',
            'Pick a throw in the bottom row. Snowballs are unlimited, the five others are limited.',
            'Press Throw! and the turn passes. Whoever runs out of warmth first is frozen and loses.',
        ],
        tips: [
            'Your last angle and power stay set. After a miss, change them a little and do not start over.',
            'The wind changes only a little each turn, so a throw that just hit is usually still close next time.',
            'Aim line shows the whole path, three times a game. Turn it on, adjust, then turn it off before you throw, and none is used up.',
            'The Giant ball bursts so wide that landing close is enough. Save it for when a direct hit is hard.',
            'For a high score, win in few throws and stay warm. Beating the CPU on Hard gives a bigger base score.',
        ],
        facts: [
            'With no wind and no air in the way, a thrown object draws a curve called a parabola. The dots in the game bend like that.',
            'On flat ground without drag, 45° gives the longest throw. With different heights or wind, the best angle changes.',
            'Slightly damp snow packs into a ball better than dry, very cold snow, because a little water helps the grains stick.',
        ],
        who: 'From children who can adjust a number to grandparents. Two players on one device is lovely when the family is together.',
        time: 'A few minutes a game.',
        dare: 'Chip beat the CPU on Easy in four throws. How many do you need?',
        share: {
            question: 'With the wind blowing, which angle hits across the hills',
            topic: 'throwing angles and wind',
        },
    },
    cards: {
        zh: '两个雪人隔着山谷打雪仗：看角度、看风向，六种扔法任你选。可两人同机玩。',
        es: 'Dos muñecos de nieve y un valle: calcula el ángulo y el viento. Contra la máquina o dos en un dispositivo.',
        hi: 'दो हिममानव और एक घाटी: कोण और हवा देखकर बर्फ का गोला फेंकें। दो लोग एक ही डिवाइस पर खेल सकते हैं।',
        ar: 'رجلا ثلج ووادٍ بينهما: احسب الزاوية والريح ثم ارمِ. ضد الجهاز أو لاعبان على جهاز واحد.',
        fr: 'Deux bonshommes de neige, une vallée : vise selon l’angle et le vent. Contre l’ordinateur ou à deux.',
        pt: 'Dois bonecos de neve e um vale: ajuste o ângulo e o vento. Contra a máquina ou em dupla no mesmo aparelho.',
        ru: 'Два снеговика и долина между ними: учтите угол и ветер. Против компьютера или вдвоём на одном устройстве.',
        ja: '谷をはさんで雪だるまの雪合戦。角度と風を読んで投げよう。1台で2人でも遊べる。',
        ko: '골짜기를 사이에 둔 눈사람 눈싸움. 각도와 바람을 읽고 던져요. 한 기기로 둘이서도 할 수 있어요.',
        it: 'Due pupazzi di neve e una valle: calcola angolo e vento. Contro il computer o in due sullo stesso dispositivo.',
    },
};

export default article;
