import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-ban-sao',
    topic: 'arcade',
    date: '2026-12-23T14:01',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/star-raid/2-pierce-1440x900.webp',
            crop: [20, 80, 750],
            vi: 'Vừa nhặt "Đạn xuyên" ở cấp 2, giữa một đàn sao xanh nhỏ.',
            en: 'Pierce picked up on level 2, in the middle of a flock of small cyan stars.',
        },
        {
            from: 'docs/nghiep-vu/anh/star-raid/3-split-1440x900.webp',
            crop: [250, 80, 800],
            vi: 'Khối xanh dương to vỡ ra bốn khối nhỏ. Hai vật phẩm đang chờ ngay cạnh tàu.',
            en: 'A big blue shape breaks into four small ones. Two power-ups wait beside the ship.',
        },
        {
            from: 'docs/nghiep-vu/anh/star-raid/4-late-1440x900.webp',
            crop: [640, 80, 800],
            vi: 'Cấp 7: khối xanh lá khổng lồ đi rất chậm. Vòng tròn nhỏ ở góc là bản đồ.',
            en: 'Level 7: the giant green shapes move very slowly. The small circle in the corner is the map.',
        },
    ],
    vi: {
        title: 'Bắn sao trong vòng tròn: lượn, ngắm và giữ khoảng trống',
        dek: 'Lái phi thuyền trong vòng sáng, bắn tan những ngôi sao và khối hình bay tới. Mẹo né, dùng vật phẩm và lên cấp cao.',
        story: [
            'Tối qua Chip gấp một chiếc phi thuyền giấy rồi thổi phù một cái. Trong mơ, nó bay thật, giữa một vòng tròn phát sáng!',
            'Sao xanh, sao hồng, khối vuông, khối tròn từ mọi phía rủ nhau bay vào. Chip bắn một ngôi sao: bụp, nó tan ra như pháo giấy.',
            'Chip đứng yên bắn mãi, tới lúc quay lại thì sao đã đầy sau lưng. Hoá ra phải vừa lượn vừa bắn mới vui.',
        ],
        steps: [
            'Bấm "Bắt đầu". Bay bằng W A S D hoặc phím mũi tên.',
            'Đưa chuột để ngắm, giữ chuột để bắn.',
            'Trên điện thoại, ngón trái kéo để bay và tàu tự bắn. Muốn tự ngắm thì giữ ngón phải.',
            'Bắn tan đủ số vật thì lên cấp. Thanh nhỏ dưới ô "Cấp" cho biết còn bao xa.',
            'Chạm vào sao thì "Máu" giảm dần. Hết máu, hoặc bấm "Kết thúc lượt", là xong lượt.',
        ],
        tips: [
            'Trên máy tính, bấm F để tàu tự bắn. Tay chuột chỉ còn việc ngắm, đỡ mỏi hẳn.',
            'Máu giảm dần khi chạm, không mất hết một lần. Lỡ chạm thì bay thẳng ra chỗ trống ngay.',
            'Khối xanh dương to vỡ thành bốn khối nhỏ. Bắn nó từ xa rồi dọn từng khối.',
            'Vật phẩm có tác dụng khoảng năm giây. Lấy được "Ba tia" hay "Bắn nhanh" thì quay về phía đông sao nhất.',
            'Nhìn bản đồ tròn ở góc trên bên phải để tìm khoảng trống. Bay quanh giữa vòng dễ thoát hơn là nép sát mép.',
        ],
        facts: [
            'Ngôi sao thật là một quả cầu khí rất nóng, không có cánh nhọn. Những tia ta thấy là do ánh sáng toả ra khi đi qua mắt hay ống kính.',
            'Mặt Trời cũng là một ngôi sao. Nó trông to và sáng vì ở gần ta hơn mọi ngôi sao khác.',
            'Sao màu xanh nóng hơn sao màu đỏ. Màu sắc giúp các nhà thiên văn đoán được nhiệt độ của sao.',
            'Ngoài vũ trụ gần như không có không khí để cản, nên tàu tắt máy vẫn trôi tiếp. Phi thuyền trong game tự chậm lại cho dễ lái.',
        ],
        who: 'Hợp với bạn thích game cần mắt tinh, tay khéo. Người mới cứ ở vài cấp đầu để quen lái.',
        time: 'Khoảng 2–5 phút một lượt. Bấm P để tạm dừng.',
        dare: 'Chip bay tới cấp 8 rồi. Bạn bay tới cấp mấy?',
        share: {
            question: 'Sao bay tới từ mọi phía, bạn trụ được tới cấp mấy',
        },
    },
    en: {
        title: 'Star Raid: glide, aim and keep some space around you',
        dek: 'Fly inside a glowing ring and pop the stars and shapes that drift in. Tips for dodging, power-ups and higher levels.',
        story: [
            'Last night I folded a paper spaceship and blew on it. In my dream it really flew, inside a glowing ring!',
            'Cyan stars, pink stars, squares and round shapes came floating in from every side. I shot one star: pop, it burst like confetti.',
            'I stood still and kept shooting, and when I turned around the space behind me was full. It is more fun to glide while you shoot.',
        ],
        steps: [
            'Press Start. Fly with W A S D or the arrow keys.',
            'Move the mouse to aim and hold it down to fire.',
            'On a phone, drag with your left thumb to fly, and the ship fires by itself. To aim yourself, hold your right thumb.',
            'Pop enough shapes and you go up a level. The thin bar under Level shows how far you are.',
            'Touching a star drains Health. When it is empty, or when you press End round, the round is over.',
        ],
        tips: [
            'On a computer, press F to fire automatically. Your mouse hand only has to aim, which is much less tiring.',
            'Health drains while you touch something, not all at once. If you bump into a star, fly straight to an empty spot.',
            'The big blue shape breaks into four small ones. Shoot it from far away, then clear them one by one.',
            'A power-up lasts about five seconds. With Triple shot or Rapid fire, turn to the side with the most stars.',
            'Use the round map at the top right to find empty space. Near the middle it is easier to slip away than at the rim.',
        ],
        facts: [
            'A real star is a ball of very hot gas without points. The rays we see come from light spreading in our eye or a lens.',
            'The Sun is a star too. It looks big and bright because it is closer to us than any other star.',
            'Blue stars are hotter than red ones. Colour helps astronomers work out the temperature of a star.',
            'Space has almost no air to slow you down, so a ship with its engine off drifts on. The ship in the game slows by itself, to make it easier to steer.',
        ],
        who: 'For players who like quick eyes and hands. New pilots can stay on the first levels until steering feels easy.',
        time: 'About 2–5 minutes a round. Press P to pause.',
        dare: 'Chip has flown to level 8. Which level can you reach?',
        share: {
            question: 'Stars come in from every side: which level can you reach',
        },
    },
    cards: {
        zh: '驾驶飞船在光圈里穿梭，击碎从四面飘来的星星和图形，捡道具，冲更高等级。',
        es: 'Pilota tu nave en un anillo de luz, deshaz estrellas y figuras, recoge mejoras y sube de nivel.',
        hi: 'चमकते घेरे में यान उड़ाएँ, आते तारों और आकृतियों को तोड़ें और ऊँचे स्तर तक पहुँचें।',
        ar: 'قد مركبتك داخل حلقة مضيئة، وفتّت النجوم والأشكال القادمة، واجمع القوى وارتقِ في المستويات.',
        fr: 'Pilote ton vaisseau dans un anneau de lumière, éclate étoiles et formes, et monte de niveau.',
        pt: 'Pilote a nave dentro do anel de luz, desfaça estrelas e formas, pegue melhorias e suba de nível.',
        ru: 'Летайте в светящемся кольце, разбивайте звёзды и фигуры, собирайте усиления и растите в уровне.',
        ja: '光の輪の中で宇宙船を飛ばし、寄ってくる星や図形をうち消そう。アイテムでパワーアップ。',
        ko: '빛나는 고리 안에서 우주선을 몰며 다가오는 별과 도형을 터뜨리고 더 높은 레벨에 도전해요.',
        it: 'Pilota la navicella in un anello di luce, dissolvi stelle e forme, prendi i potenziamenti e sali di livello.',
    },
};

export default article;
