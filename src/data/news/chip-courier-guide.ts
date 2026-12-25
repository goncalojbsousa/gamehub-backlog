import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-chip-courier',
    topic: 'chip',
    date: '2026-12-23T13:10',
    chipOnCover: 'left',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/chip-courier/guide-2-large-crate-1440x900.webp',
            crop: [280, 0, 900],
            vi: 'Thùng lớn thì phải phanh. Thẻ khách chuyển xanh lá là giao được rồi.',
            en: 'A large crate needs the brake. When the customer card turns green, you can deliver.',
        },
        {
            from: 'docs/nghiep-vu/anh/chip-courier/guide-1-hot-parcel-1440x900.webp',
            crop: [280, 0, 900],
            vi: 'Mang pizza nóng cho đầu bếp Peppe: chạy theo mũi tên cam tới vòng vàng.',
            en: 'Hot pizza for Chef Peppe: follow the orange arrows to the golden ring.',
        },
        {
            from: 'docs/nghiep-vu/anh/chip-courier/guide-3-coffee-1440x900.webp',
            crop: [300, 0, 900],
            vi: 'Vừa ghé trạm cà phê xong: thêm 3 giây và đầy bình tăng tốc.',
            en: 'Just after a coffee stop: 3 more seconds and a full turbo.',
        },
    ],
    vi: {
        title: 'Chip Giao Hàng: lái xe quanh kênh đào, ném hàng trúng tâm',
        dek: 'Theo mũi tên cam, dừng đèn đỏ, thả kiện hàng đúng vòng vàng. Mẹo xuất phát tên lửa và lấy ba sao cùng Chip.',
        story: [
            'Sáng nay Chip có bốn kiện hàng, trong đó có một hộp pizza còn bốc khói. Mùi thơm bay khắp nóc xe!',
            'Chip lái mà cứ hít hít, suýt nữa thì chạy vào làn ngược chiều. Biển báo đỏ hiện lên: "Đi bên phải!"',
            'Tới nơi, pizza vẫn nóng hổi. Đầu bếp Peppe cười tít mắt, còn Chip thì đói bụng luôn.',
        ],
        steps: [
            'Bấm "BẮT ĐẦU". Giữ W hoặc ↑ để chạy, A D để rẽ, S hoặc ↓ để phanh. Trên điện thoại dùng nút lái ở dưới màn hình.',
            'Đi theo mũi tên cam trên đường. Giao đúng thứ tự khách, thẻ vàng ở dưới cho biết người tiếp theo.',
            'Tới gần vòng vàng thì bấm phím Cách (hoặc chạm thẻ khách) để thả hàng.',
            'Đi bên phải và dừng đèn đỏ. Mỗi vé phạt mất điểm và 3 giây.',
            'Bấm Shift để tăng tốc, Q để bấm còi cho xe máy chậm lại.',
            'Giao hết trước khi hết giờ là qua màn. Dùng tem đổi xe mới trong "GARA".',
        ],
        tips: [
            'Lúc đếm ngược, đợi số 1 hiện ra rồi mới giữ ga. Xe sẽ "Xuất phát tên lửa" và được 75 điểm. Giữ sớm quá thì xe ho khụ khụ.',
            'Đừng ném ngay khi vừa thấy khách. Đợi thẻ khách hiện "TRÚNG TÂM" rồi hãy bấm, điểm cao hơn và chuỗi tăng hai nấc.',
            'Mỗi kiện giao xong được cộng thêm vài giây. Cứ yên tâm chờ đèn đỏ, vẫn kịp mà!',
            'Muốn ba sao: không vé phạt nào và còn ít nhất 12 giây khi giao xong.',
            'Hàng dễ vỡ thì đừng va quẹt. Còn nguyên tới tay khách sẽ được thêm điểm.',
        ],
        facts: [
            'Chip ngồi lái thật đó! Nhìn từ trên cao, bạn sẽ thấy cái đầu cam ló ra khỏi cửa nóc xe.',
            'Thị trấn có tám khu phố, khu đầu tên là "Bến kênh quanh co". Màn 1 có bốn khách, càng về sau càng đông, nhiều nhất chín khách.',
            'Màn 1 trời nắng, màn 2 hoàng hôn, màn 3 phố lên đèn, rồi quay lại từ đầu.',
            'Tem giao hàng tính theo cách bạn lái: điểm, số sao và số kiện. Xe nào cũng có giá ghi sẵn.',
        ],
        who: 'Bạn thích lái xe và ngắm phố. Bạn nhỏ chơi được, nhớ dừng đèn đỏ như ngoài đường nhé.',
        time: 'Khoảng 2 phút một màn.',
        dare: 'Màn 1, Chip giao đủ bốn kiện, không vé phạt nào, được 5.246 điểm. Tới lượt bạn cầm lái!',
        share: {
            question: 'Bạn có giao đủ bốn kiện hàng mà không bị vé phạt nào không',
            topic: 'việc dừng đèn đỏ và đi đúng làn đường',
        },
    },
    en: {
        title: 'Chip Courier: drive by the canals and hit the bullseye',
        dek: 'Follow the orange arrows, stop at red lights, drop parcels in the golden ring. Tips for the rocket start and three stars.',
        story: [
            'I had four parcels this morning, and one was a pizza still steaming. The smell filled the whole van!',
            'I drove along sniffing and nearly ended up in the wrong lane. A red sign popped up: "Keep right!"',
            'The pizza was still piping hot when I arrived. Chef Peppe smiled from ear to ear, and my tummy rumbled.',
        ],
        steps: [
            'Press "START". Hold W or ↑ to drive, A D to turn, S or ↓ to brake. On a phone use the driving buttons at the bottom.',
            'Follow the orange arrows on the road. Deliver in order; the yellow card at the bottom shows who is next.',
            'Near the golden ring, press Space (or tap the customer card) to drop the parcel.',
            'Keep right and stop at red lights. Each ticket costs points and 3 seconds.',
            'Press Shift for turbo, and Q to honk so that scooters slow down.',
            'Deliver everything before the time is up to finish the stage. Trade stamps for new vans in the "GARAGE".',
        ],
        tips: [
            'In the countdown, wait for the number 1 before you hold the gas. You get a rocket start and 75 points. Too early and the van just coughs.',
            'Do not toss as soon as you see the customer. Wait until the card says "BULLSEYE": more points, and the chain grows by two.',
            'Every parcel you deliver adds a few seconds. So relax at the red light, there is time!',
            'For three stars: no tickets at all and at least 12 seconds left at the end.',
            'With fragile parcels, do not bump into anything. Unbroken goods earn extra points.',
        ],
        facts: [
            'I really am at the wheel! Look from above and you will see an orange head sticking out of the roof hatch.',
            'The town has eight districts, and the first is "Winding Canal Harbor". Stage 1 has four customers, later ones have more, up to nine.',
            'Stage 1 is sunny, stage 2 is at sunset, stage 3 has the street lights on, and then it starts again.',
            'Delivery stamps depend on how you drive: points, stars and parcels. Every van has a fixed price.',
        ],
        who: 'Anyone who likes driving and looking at a pretty town. Fine for children: stop at red lights, just like on a real street.',
        time: 'About 2 minutes a stage.',
        dare: 'In stage 1 I delivered all four parcels with no ticket and got 5,246 points. Your turn at the wheel!',
        share: {
            question: 'Can you deliver all four parcels without a single ticket',
            topic: 'stopping at red lights and keeping to the right lane',
        },
    },
    cards: {
        zh: '和 Chip 一起开车穿过运河小镇，红灯停，把包裹投进金色圆圈。',
        es: 'Conduce con Chip por un pueblo de canales, para en rojo y deja los paquetes en el círculo dorado.',
        hi: 'Chip के साथ नहरों वाले शहर में गाड़ी चलाएँ, लाल बत्ती पर रुकें और पार्सल सुनहरे घेरे में डालें।',
        ar: 'قُد مع Chip في بلدة القنوات، وتوقف عند الإشارة الحمراء، وضع الطرود في الدائرة الذهبية.',
        fr: 'Roule avec Chip dans une ville de canaux, arrête-toi au rouge et vise le cercle doré.',
        pt: 'Dirija com Chip pela cidade dos canais, pare no vermelho e acerte o círculo dourado.',
        ru: 'Езжайте с Chip по городу каналов, стойте на красный и бросайте посылки в золотой круг.',
        ja: 'Chipと運河の町をドライブ。赤信号で止まり、荷物を金色の輪に届けよう。',
        ko: 'Chip과 함께 운하 마을을 달려요. 빨간불에 멈추고 택배를 금색 원 안에 넣어요.',
        it: 'Guida con Chip nella città dei canali, fermati al rosso e centra il cerchio dorato.',
    },
};

export default article;
