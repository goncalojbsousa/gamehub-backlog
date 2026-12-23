import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-organ-tank',
    topic: 'body',
    date: '2026-12-23T10:11',
    twoPlayers: true,
    chipOnCover: 'shown',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/organ-tank/3-play-stomach-1440x900.webp',
            crop: [270, 0, 900],
            vi: 'Chip lái xe tăng trong màn dạ dày, chặn vi khuẩn ngay ở lối vào.',
            en: 'Chip’s tank in the stomach level, stopping bacteria right at the entrance.',
        },
        {
            from: 'docs/nghiep-vu/anh/organ-tank/guide-shield-1440x900.webp',
            crop: [391, 330, 420],
            vi: 'Một phế cầu bị khiên chặn đường, phải đứng lại gặm.',
            en: 'A pneumococcus stopped by a shield has to stand and chew.',
        },
        {
            from: 'docs/nghiep-vu/anh/organ-tank/guide-cilia-1440x900.webp',
            crop: [270, 0, 900],
            vi: 'Phổi tự vệ: lông mao quét cả đám ngược về cửa vào.',
            en: 'The lungs defend themselves: cilia sweep the whole group back to the entrance.',
        },
    ],
    vi: {
        title: 'Chip Và Xe Tăng Tí Hon: chặn đường, dựng khiên, giữ sáu cơ quan',
        dek: 'Một chiếc xe tăng tưởng tượng, sáu cơ quan và những cách tự vệ có thật của cơ thể. Mẹo giữ đủ năm tim cùng Chip.',
        story: [
            'Chip lái xe tăng! Xe này là tưởng tượng thôi, trong người bạn không có đâu. Nhưng thứ Chip thích nhất thì có thật: nút tự vệ của từng cơ quan.',
            'Ở phổi, lông mao quét một phát là cả đàn vi khuẩn trôi ngược về. Lần đầu thấy, Chip reo ầm lên.',
            'Xe không bao giờ hỏng. Kẹt bong bóng một giây rồi lại chạy tiếp.',
        ],
        steps: [
            'Chọn cơ quan rồi bấm "Chơi". Lái bốn hướng bằng cần tròn, W A S D hoặc phím mũi tên. Xe tự vào giữa đường nên rẽ rất dễ.',
            'Giữ nút ngôi sao (Space) để bắn. Con nào hết sức thì tan thành bong bóng.',
            'Bấm nút khiên (E) để dựng khiên chắn ngang ô phía trước. Bạn có 3 khiên, cứ 6 giây hồi một cái.',
            'Bắn đủ 14 con thì nút tự vệ sáng lên. Bấm nút đó (Q) để cơ quan tự lo.',
            'Cơ quan có 5 tim. Mỗi con lọt tới nơi mất 1 tim, cả đàn lớn mất 2.',
        ],
        tips: [
            'Đừng đuổi theo từng con. Đứng ở ngã ba gần cơ quan, bạn chặn được hai đường.',
            'Dựng khiên ngay trước mặt con đang đi tới. Nó đứng lại gặm khiên, còn bạn quay sang lo con khác.',
            'Nút tự vệ đếm lại từ đầu ở mỗi cơ quan. Đông là dùng, đừng để dành sang màn sau.',
            'Ở dạ dày, axit làm mọi con yếu đi, trừ H. pylori. Đàn lớn cuối màn lại đúng là H. pylori, nên hãy tự tay bắn.',
            'Xong một cơ quan, mỗi tim còn lại được cộng 60 điểm, còn lọt một con là đứt luôn chuỗi điểm.',
        ],
        facts: [
            'Đường thở có một lớp nhầy giữ bụi và vi khuẩn. Lông mao quét lớp nhầy ấy ngược lên, đưa chúng ra khỏi phổi.',
            'Dịch dạ dày rất chua, pH chỉ khoảng 1,5 đến 3,5, nên phần lớn vi khuẩn nuốt vào không qua nổi.',
            'Gan có đội đại thực bào riêng, gọi là tế bào Kupffer.',
            'Mạch nhỏ trong não có thành rất kín. Các nhà khoa học gọi đó là hàng rào máu – não.',
        ],
        who: 'Bạn thích game lái xe bắn nhau kiểu cổ điển. Chơi một mình, hai người cùng đội, hoặc đấu nhau trên một máy.',
        time: 'Khoảng 10 phút nếu đi nhiều cơ quan. Dừng giữa chừng và ghi điểm lúc nào cũng được.',
        dare: 'Chip lái xe tăng giữ được cơ quan rồi. Bạn giữ nổi đủ 5 tim không?',
        share: {
            question: 'Phổi và dạ dày tự bảo vệ mình bằng cách nào',
            topic: 'cách các cơ quan tự bảo vệ',
            subject: 'Khoa học tự nhiên',
        },
        note: 'Đây là trò chơi, không phải lời khuyên y tế.',
    },
    en: {
        title: 'Chip and the Tiny Tank: block the way and guard six organs',
        dek: 'An imaginary tank, six organs and the real ways a body defends itself. Tips for keeping all five hearts.',
        story: [
            'I drive a tank! It is imaginary, there is none inside you. But my favourite part is real: every organ has its own way to defend itself.',
            'In the lungs, one sweep of the cilia sends the whole crowd drifting back. The first time I saw it I cheered out loud.',
            'The tank never breaks. Stuck in a bubble for a second, then off again.',
        ],
        steps: [
            'Choose an organ and press Play. Steer in four directions with the round stick, W A S D or the arrow keys. The tank lines itself up, so turning is easy.',
            'Hold the star button (Space) to fire. A tired germ turns into bubbles.',
            'Press the shield button (E) to block the tile ahead. You have 3 shields, and one comes back every 6 seconds.',
            'Pop 14 germs and the defence button lights up. Press it (Q) and the organ defends itself.',
            'The organ has 5 hearts. One germ getting through costs 1, the big crowd costs 2.',
        ],
        tips: [
            'Do not chase every germ. Stand at a fork near the organ and you cover two roads.',
            'Set a shield right in front of a germ on its way. It stops to chew, and you turn to the next one.',
            'The defence button counts from zero again at every organ. Use it when it gets crowded, not later.',
            'In the stomach, acid weakens everyone except H. pylori. The crowd at the end is H. pylori too, so shoot it yourself.',
            'Each heart left adds 60 points when an organ is done, and one germ getting through also breaks your chain.',
        ],
        facts: [
            'Airways have a layer of mucus that traps dust and bacteria. Cilia sweep it upward and out of the lungs.',
            'Stomach juice is very acidic, about pH 1.5 to 3.5, so most swallowed bacteria do not get past it.',
            'The liver has its own macrophages, called Kupffer cells.',
            'Small vessels in the brain have very tight walls. Scientists call this the blood–brain barrier.',
        ],
        who: 'Fans of classic tank games. Play alone, team up, or face each other on one device.',
        time: 'About 10 minutes for several organs. You can stop and keep your score at any time.',
        dare: 'Chip guarded the organ with a tank. Can you keep all 5 hearts?',
        share: {
            question: 'How do the lungs and the stomach defend themselves',
            topic: 'how organs defend themselves',
            subject: 'science',
        },
        note: 'This is a game, not medical advice.',
    },
    cards: {
        zh: '驾驶想象中的小坦克，用盾牌挡路，守护六个器官。',
        es: 'Conduce un tanque imaginario, bloquea el paso con escudos y protege seis órganos.',
        hi: 'काल्पनिक टैंक चलाएँ, ढाल से रास्ता रोकें और छह अंगों को बचाएँ।',
        ar: 'قد دبابة خيالية وسُدّ الطريق بالدروع واحمِ ستة أعضاء.',
        fr: 'Conduis un char imaginaire, bloque le passage avec des boucliers et protège six organes.',
        pt: 'Dirija um tanque imaginário, feche o caminho com escudos e proteja seis órgãos.',
        ru: 'Ведите воображаемый танк, ставьте щиты и защищайте шесть органов.',
        ja: '空想の戦車を運転し、盾で道をふさいで6つの臓器を守ろう。',
        ko: '상상 속 탱크를 몰고 방패로 길을 막아 여섯 기관을 지켜요.',
        it: 'Guida un carro armato immaginario, blocca la strada con gli scudi e proteggi sei organi.',
    },
};

export default article;
