import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-gap-chuoi',
    topic: 'puzzle',
    date: '2026-12-23T11:58',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/chain-fold/1-hint-1440x900.webp',
            crop: [152, 62, 768],
            vi: 'Màn 1 sau khi bấm "Gợi ý": kéo hạt đang sáng tới vòng xanh. Hạt cam đang há miệng vì sợ nước.',
            en: 'Level 1 after pressing "Hint": drag the glowing bead to the green ring. The orange beads look worried about the water.',
        },
        {
            from: 'docs/nghiep-vu/anh/chain-fold/2-clasp-1440x900.webp',
            crop: [265, 190, 570],
            vi: 'Màn "Khoá vòng" đang ở −3. Đường đứt màu vàng nối các cặp hạt cam đã chạm nhau.',
            en: 'The Clasp level at −3. Dashed yellow lines join the orange pairs that touch.',
        },
        {
            from: 'docs/nghiep-vu/anh/chain-fold/3-chain-36-1440x900.webp',
            crop: [178, 78, 752],
            vi: 'Chuỗi 36 hạt ở −11, còn thiếu 3 cặp. Hạt cam nằm kín bên trong thì cười híp mắt.',
            en: 'The 36-bead chain at −11, three pairs to go. Orange beads tucked deep inside smile with closed eyes.',
        },
    ],
    vi: {
        title: 'Gấp chuỗi: giấu những hạt cam sợ nước vào trong',
        dek: 'Kéo và xoay một chuỗi hạt để các hạt cam chạm nhau. Chip chỉ cách đọc nét mặt hạt, tìm cặp ghép được và đi dần qua 11 màn.',
        story: [
            'Trời đổ mưa, Chip và đám bạn đang nắm tay nhau thành một hàng dài. Mấy bạn áo cam sợ ướt, cuống quýt cả lên.',
            'Bạn áo xanh thì khoái mưa. Chip bảo: "Không ai buông tay nhé, mình cuộn lại!" Cả hàng cuộn tròn, áo cam vào giữa, áo xanh đứng ngoài.',
            'Bên trong ấm và khô. Mấy bạn áo cam tựa vào nhau, cười híp cả mắt. Chip nhìn mà cũng muốn chui vào.',
        ],
        steps: [
            'Kéo một hạt, cả chuỗi tự đi theo. Chuỗi không bao giờ đứt và không tự cắt qua nhau.',
            'Chạm một hạt để xoay một đầu chuỗi quanh nó. Giữ lâu rồi thả thì xoay chiều ngược lại.',
            'Đưa các hạt cam lại cạnh nhau. Mỗi cặp chạm nhau mà không nối liền trong chuỗi được −1 năng lượng.',
            'Năng lượng càng thấp càng tốt. Chạm mốc ghi ở góc trên là xong màn, được ba sao.',
            'Bấm "Gợi ý" để thấy nên kéo hạt nào tới đâu, "Hoàn tác" để lùi một nước, "3D" để ngắm nếp gấp.',
            'Có ít nhất một cặp là nộp được bằng nút "Xong". Muốn đổi màn thì chạm tên màn ở góc trên bên trái.',
        ],
        tips: [
            'Màn 1 chỉ cần hai lần chạm. Giữ lâu hạt thứ tư từ trái rồi thả, sau đó chạm nhanh hạt thứ năm.',
            'Nhìn mặt hạt cam. Còn há miệng, đổ mồ hôi là quanh nó còn nhiều nước, cười híp mắt là đã được giấu kín.',
            'Hai hạt cam chỉ chạm nhau được khi giữa chúng có số hạt chẵn: 2, 4, 6... Đếm trước cho khỏi mất công.',
            'Đừng ngại gỡ ra một cặp. Ở màn "Lõi nhỏ", Chip đang ở −3, lùi về −2, rồi một nước nữa xuống thẳng −6.',
            'Hạt ở hai đầu chuỗi dễ di chuyển nhất. Gấp phần giữa trước, rồi đưa hai đầu vào sau.',
            '"Làm lại" duỗi thẳng cả chuỗi, nhưng bấm "Hoàn tác" là lấy lại được nếp cũ. Cứ thử thoải mái.',
        ],
        facts: [
            'Protein trong cơ thể cũng là những chuỗi dài tự gấp lại. Phần kỵ nước thường gom vào lõi, tránh xa nước.',
            'Mô hình hai loại hạt này do nhà khoa học Ken Dill đề xuất năm 1985. Protein thật được ghép từ 20 loại mắt xích thường gặp, nên phức tạp hơn nhiều.',
            'Sáu màn cuối là các chuỗi chuẩn mà giới khoa học dùng để thử thuật toán gấp trên máy tính, quen thuộc từ năm 1993.',
            'Mốc của các chuỗi chuẩn là mức tốt nhất người ta từng tìm được, từ −8 tới −23.',
        ],
        who: 'Bạn thích xếp hình và gỡ rối. Năm màn đầu ngắn, hợp để làm quen.',
        time: 'Vài phút một màn đầu, chuỗi 48 và 50 hạt có thể mất cả buổi. Game nhớ kết quả tốt nhất trên máy.',
        dare: 'Chip gấp chuỗi 20 hạt xuống −9 trong 7 nước. Bạn gấp thử xem có ra nếp khác không?',
        share: {
            question: 'Mưa xuống, hạt nào trốn vào trong, hạt nào thích ở ngoài',
            topic: 'vì sao những hạt sợ nước trốn vào trong',
        },
        note: 'Game là mô hình đơn giản để học, chưa góp gì cho nghiên cứu thật. Trang chơi có chỉ chỗ cho bạn nào muốn góp sức thật.',
    },
    en: {
        title: 'Chain Fold: hide the orange beads that fear water',
        dek: 'Drag and turn a chain of beads until the orange ones touch. Chip shows how to read their faces and find pairs as the 11 levels grow.',
        story: [
            'It started to rain while my friends and I stood hand in hand in a long line. The friends in orange hate getting wet, and what a fuss they made.',
            'The friends in teal love rain. I said: "Nobody let go, we are rolling up!" The line curled round, orange in the middle, teal outside.',
            'It was warm and dry in there. The orange ones leaned together and smiled with closed eyes. I wanted to crawl in too.',
        ],
        steps: [
            'Drag a bead and the chain follows. It never breaks and never crosses itself.',
            'Tap a bead to swing one end of the chain around it. Hold it for a moment and let go to swing the other way.',
            'Bring orange beads side by side. Each pair that touches without being linked in the chain gives −1 energy.',
            'Lower energy is better. Reach the goal shown at the top and the level is done, with three stars.',
            'Press "Hint" to see which bead to drag and where, "Undo" to take back a move, "3D" to admire your fold.',
            'With at least one pair you can hand in your fold with "Done". To change level, tap its name at the top left.',
        ],
        tips: [
            'Level 1 takes only two taps. Hold the fourth bead from the left and let go, then tap the fifth bead quickly.',
            'Watch the orange faces. An open mouth and sweat mean lots of water around, closed smiling eyes mean well hidden.',
            'Two orange beads can only touch if an even number of beads lies between them: 2, 4, 6... Count first and save effort.',
            'Do not be afraid to undo a pair. On Little core I was at −3, went back to −2, and one more move took me straight to −6.',
            'The beads at both ends move most easily. Fold the middle first, then bring in the ends.',
            '"Reset" straightens the chain, but "Undo" brings your fold back. So try things freely.',
        ],
        facts: [
            'Proteins in your body are long chains that fold up too. The parts that avoid water usually gather in a core, away from it.',
            'This model with two kinds of beads was proposed by the scientist Ken Dill in 1985. Real proteins are built from 20 common kinds of links, so they are far more complex.',
            'The last six levels are benchmark chains that scientists use to test folding algorithms on computers, well known since 1993.',
            'The goals of the benchmark chains are the best values ever found, from −8 to −23.',
        ],
        who: 'Anyone who likes puzzles and untangling. The first five levels are short and gentle.',
        time: 'A few minutes for an early level. The chains with 48 and 50 beads can fill an afternoon. The game remembers your best on this device.',
        dare: 'I folded the 20-bead chain to −9 in 7 moves. Can you find a different fold?',
        share: {
            question: 'When it rains, which beads hide inside and which stay out',
            topic: 'why beads that fear water hide inside',
        },
        note: 'The game is a simple model for learning and adds nothing to real research. Its play page shows where you can help for real.',
    },
    cards: {
        zh: '拖动、旋转珠链，把怕水的橙色珠子藏到里面。和 Chip 一起折完 11 关。',
        es: 'Arrastra y gira la cadena para esconder dentro las bolitas naranjas que temen al agua. 11 niveles con Chip.',
        hi: 'मोतियों की लड़ी खींचें और घुमाएँ, पानी से डरने वाले नारंगी मोती अंदर छिपाएँ। Chip के साथ 11 स्तर।',
        ar: 'اسحب السلسلة وأدرها لتخبئ الخرزات البرتقالية التي تخاف الماء في الداخل. 11 مرحلة مع Chip.',
        fr: 'Tire et tourne la chaîne pour cacher à l’intérieur les billes orange qui craignent l’eau. 11 niveaux avec Chip.',
        pt: 'Arraste e gire a corrente para esconder dentro as contas laranja que têm medo de água. 11 fases com o Chip.',
        ru: 'Тяните и поворачивайте цепочку, чтобы спрятать внутрь оранжевые бусины, которые боятся воды. 11 уровней вместе с Chip.',
        ja: 'ビーズの鎖を引っぱって回し、水が苦手なオレンジのビーズを内側に隠そう。Chipと11ステージ。',
        ko: '구슬 사슬을 끌고 돌려서 물을 무서워하는 주황 구슬을 안쪽에 숨겨요. Chip과 함께 11단계.',
        it: 'Trascina e gira la catena per nascondere all’interno le perline arancioni che temono l’acqua. 11 livelli con Chip.',
    },
};

export default article;
