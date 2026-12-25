import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-xe-ui-tuyet',
    topic: 'arcade',
    date: '2026-12-23T14:05',
    chipOnCover: 'shown',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/snow-plow/2-plowing-1440x900.webp',
            crop: [240, 180, 680],
            vi: 'Lưỡi ủi mở một lối đi, còn quả bóng tuyết kéo sau xe cứ to dần.',
            en: 'The blade clears a path while the snowball towed behind keeps growing.',
        },
        {
            from: 'docs/nghiep-vu/anh/snow-plow/3-boss-warning-1440x900.webp',
            crop: [320, 50, 850],
            vi: 'Vòng vàng dưới chân trùm là lời báo trước. Lúc này ném bóng tuyết để phản đòn.',
            en: 'The yellow ring under the boss is a warning. Throw your snowball now to counter.',
        },
        {
            from: 'docs/nghiep-vu/anh/snow-plow/4-second-lap-1440x900.webp',
            crop: [290, 40, 850],
            vi: 'Vòng 2: hành tinh lại đầy tuyết, bốn trùm cùng lúc, và quả bóng đã to hơn cả xe.',
            en: 'Lap 2: a planet full of snow again, four bosses at once, and a ball bigger than the plow.',
        },
    ],
    vi: {
        title: 'Xe ủi tuyết: 3 phút dọn sạch cả một hành tinh cùng Chip',
        dek: 'Lái xe ủi, kéo quả bóng tuyết to dần, ném trùm và nâng cấp máy. Mẹo để dọn được nhiều tuyết hơn trong 3 phút.',
        story: [
            'Sáng nay Chip mở cửa và thấy tuyết phủ kín cả hành tinh. Lối sang nhà bạn Gấu cũng biến mất!',
            'Chip nổ máy xe ủi. Một vòng, hai vòng... Quay lại nhìn, quả bóng tuyết sau xe đã to hơn chính Chip.',
            'Mải ngắm bóng, Chip húc phải một bạn trùm to đùng. Bóng xẹp còn một nửa! Từ đó Chip nhớ nhìn đường trước, ngắm bóng sau.',
        ],
        steps: [
            'Chọn phi công rồi bấm "Bắt đầu dọn tuyết". Có bốn bạn, mỗi bạn một chiêu riêng.',
            'Lái bằng W A S D hoặc phím mũi tên. Trên điện thoại thì kéo cần điều khiển.',
            'Bấm Space hoặc chạm vào màn hình để ném bóng tuyết: tuyết phía trước tan thành một hố rộng.',
            'Bấm phím E hoặc nút chiêu để dùng chiêu riêng. Chiêu của Chip là vòng xoáy lửa sưởi ấm chung quanh.',
            'Dọn tuyết để có ✦ sao. Bấm 1 để nâng lưỡi ủi, bấm 2 để nâng tốc độ.',
            'Dọn đủ 90% tuyết và hạ hết trùm thì bấm N, hoặc nút "Màn tiếp", để sang hành tinh mới.',
        ],
        tips: [
            'Nâng lưỡi ủi trước, tốc độ sau. Chip thử mỗi cách một lượt: nâng lưỡi ủi trước dọn được nhiều hơn khoảng một phần tư.',
            'Vừa lái vừa ném đều tay. Ném không làm bóng nhỏ đi, và tuyết tan vì cú ném cũng tính cho bạn.',
            'Thấy trùm là ném luôn, đừng để dành. Tuyết đã đủ 90% mà trùm còn đứng đó thì bạn chẳng còn gì để dọn.',
            'Khi hiện "Sắp đánh: ném để phản đòn!", cú ném của bạn mạnh hơn hẳn. Không muốn đánh thì lái đi, xe nhanh hơn trùm.',
            'Bị trùm húc trúng thì bóng nhỏ đi một nửa, nhưng số tuyết đã dọn vẫn còn nguyên.',
        ],
        facts: [
            'Tuyết mới rơi rất nhẹ vì khoảng chín phần mười của nó là không khí nằm giữa các bông tuyết.',
            'Tuyết trông trắng dù từng tinh thể băng thì trong suốt. Vô số mặt băng nhỏ hắt lại đủ mọi màu của ánh sáng, gộp lại thành màu trắng.',
            'Xe dọn tuyết ngoài đời hay đặt lưỡi ủi hơi chéo, để tuyết trượt sang bên đường chứ không dồn mãi phía trước.',
        ],
        who: 'Hợp với ai thích lái xe và nhìn mọi thứ sạch dần. Bạn nhỏ có thể chỉ dọn tuyết, chẳng cần đánh trùm.',
        time: 'Đúng 3 phút một lượt. Muốn nghỉ sớm thì bấm "Kết thúc lượt".',
        dare: 'Trong một lượt 3 phút, Chip dọn xong bốn hành tinh. Bạn dọn được mấy?',
        share: {
            question: 'Trong 3 phút, bạn dọn sạch được mấy hành tinh tuyết',
        },
        note: 'Chơi cùng bạn qua mạng (tối đa 4 người) chỉ dành cho người lớn đã đăng nhập và khai năm sinh.',
    },
    en: {
        title: 'Snow Plow: clear a whole planet in 3 minutes with Chip',
        dek: 'Drive the plow, grow your snowball, throw it at bosses and upgrade. Tips for clearing more snow in 3 minutes.',
        story: [
            'I opened my door this morning and snow had covered the whole planet. Even the path to Bear’s house was gone!',
            'I started the plow. One lap, two laps... I looked back, and the snowball behind me was bigger than I am.',
            'I was so busy admiring it that I bumped into a huge boss. Half my ball was gone! Now I watch the road first and the ball second.',
        ],
        steps: [
            'Pick a pilot and press the start button, "Bắt đầu dọn tuyết". There are four, each with a move of their own.',
            'Drive with W A S D or the arrow keys. On a phone, drag the stick.',
            'Press Space or tap the screen to throw your snowball: it melts a wide hole in the snow ahead.',
            'Press E or the move button for your special move. Chip’s is a warm ring of fire all around.',
            'Clearing snow earns ✦ stars. Press 1 for a better blade and 2 for more speed.',
            'Clear 90% of the snow and beat every boss, then press N or the next stage button for a new planet.',
        ],
        tips: [
            'Upgrade the blade first, speed second. I tried each once: blade first cleared about a quarter more snow.',
            'Keep throwing while you drive. A throw does not shrink your ball, and the snow it melts counts for you.',
            'Throw at a boss as soon as you see one. With 90% cleared and a boss still standing, there is nothing left to plow.',
            'When the boss warning shows, your throw hits much harder. No wish to fight? Drive off, you are faster.',
            'If a boss hits you, the ball shrinks by half, but the snow you have cleared still counts.',
        ],
        facts: [
            'Fresh snow is very light because about nine tenths of it is air between the flakes.',
            'Snow looks white though each ice crystal is clear. Countless tiny ice faces send back every colour of light, and together they make white.',
            'Real snow plows often hold the blade at a slant, so the snow slides to the roadside and does not pile up in front.',
        ],
        who: 'For anyone who likes driving and watching things get clean. Young children can just plow and skip the bosses.',
        time: 'Exactly 3 minutes a round. To stop early, press the end button, "Kết thúc lượt".',
        dare: 'Chip cleared four planets in one 3-minute round. How many can you clear?',
        share: {
            question: 'How many snowy planets can you clear in 3 minutes',
        },
        note: 'Online play with friends (up to 4) is only for signed-in adults who have given their year of birth. The words inside this game are in Vietnamese.',
    },
    cards: {
        zh: '开着铲雪车，拖着越滚越大的雪球，3 分钟清理整个雪星球。先升级铲刀！',
        es: 'Conduce la quitanieves, haz crecer tu bola de nieve y limpia un planeta entero en 3 minutos.',
        hi: 'बर्फ हटाने वाली गाड़ी चलाएँ, बर्फ का गोला बड़ा करें और 3 मिनट में पूरा ग्रह साफ करें।',
        ar: 'قد كاسحة الثلج، وكبّر كرة الثلج خلفك، ونظّف كوكبًا كاملًا في 3 دقائق.',
        fr: 'Conduis le chasse-neige, fais grossir ta boule de neige et déblaie une planète en 3 minutes.',
        pt: 'Dirija o limpa-neve, aumente sua bola de neve e limpe um planeta inteiro em 3 minutos.',
        ru: 'Ведите снегоуборщик, катите растущий снежный ком и расчистите целую планету за 3 минуты.',
        ja: '除雪車を走らせ、雪玉を大きく育てて、3分で星まるごと雪かきしよう。',
        ko: '제설차를 몰고 눈덩이를 키우며 3분 동안 행성 하나를 통째로 치워 보세요.',
        it: 'Guida lo spazzaneve, fai crescere la palla di neve e ripulisci un intero pianeta in 3 minuti.',
    },
};

export default article;
