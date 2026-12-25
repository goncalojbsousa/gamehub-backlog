import type { NewsArticle } from '@/src/lib/news/types';

const article: NewsArticle = {
    game: 'g9k-immune-team',
    topic: 'body',
    date: '2026-12-23T10:10',
    twoPlayers: true,
    chipOnCover: 'left',
    shots: [
        {
            from: 'docs/nghiep-vu/anh/immune-team/3-colony-1440x900.webp',
            crop: [170, 20, 860],
            vi: 'Một đàn tụ cầu lớn bị giữ trong lưới, đại thực bào và tương bào đứng ngay bên cạnh.',
            en: 'A large colony of staphylococci held in a net, with the macrophage and plasma cell beside it.',
        },
        {
            from: 'docs/nghiep-vu/anh/immune-team/2-play-heart-1440x900.webp',
            crop: [330, 0, 880],
            vi: 'Màn tim: những con có vòng xanh ăn được, ăn liền nhau để nối chuỗi.',
            en: 'The heart: germs with a green ring can be eaten, one after another for a chain.',
        },
        {
            from: 'docs/nghiep-vu/anh/immune-team/4-two-together-1440x900.webp',
            crop: [240, 0, 900],
            vi: 'Hai người cùng đội: mỗi người một đại thực bào, chung một hàng tế bào.',
            en: 'Two players on one team: a macrophage each, one row of cells to protect.',
        },
    ],
    vi: {
        title: 'Chip Và Đội Bạch Cầu: dán nhãn, ăn thật nhanh, nối chuỗi x5',
        dek: 'Bạn là một đại thực bào đói bụng. Đợi vòng xanh rồi ăn liền tay, tung lưới đúng lúc và giữ tám tế bào luôn tỉnh.',
        story: [
            'Chip kể bạn nghe một công việc lạ: ăn cả ngày mà vẫn được khen. Đó là việc của đại thực bào!',
            'Nhưng ăn cũng phải biết nhìn. Con vi khuẩn chưa có vòng xanh thì trơn tuột, ngoạm vào là choáng và mất chuỗi. Chip bị mấy lần rồi.',
            'Đợi bạn tương bào dán nhãn xong, rồi ngoạm một lèo năm con. Đã lắm!',
        ],
        steps: [
            'Kéo ngón tay, di chuột hoặc dùng W A S D để di chuyển.',
            'Tương bào bay bên cạnh tự bắn kháng thể. Đủ kháng thể thì con vi khuẩn có vòng xanh lá.',
            'Có vòng xanh thì ăn. Ăn liền nhau thành chuỗi, điểm nhân tới 5 lần.',
            'Bấm nút tròn (E hoặc Space) để gọi bạch cầu trung tính tung lưới, giữ mọi con trong lưới 3 giây.',
            'Cứ ăn 12 con thì có một bong bóng chi viện. Chạm vào để dùng.',
            'Đừng để vi khuẩn chạm hàng tế bào. Tám tế bào ngủ hết thì lượt kết thúc.',
        ],
        tips: [
            'Lại gần một nhóm nhưng đừng chạm vội. Tương bào bắn con ở gần, nên đứng cạnh là cả nhóm sớm có vòng xanh.',
            'Tung lưới khi đàn đông, rồi ăn trong 3 giây chúng đứng yên. 9 giây sau lại có lưới.',
            'Chi viện luôn theo thứ tự: bổ thể, bạch cầu trung tính, tế bào gốc. Bong bóng đợi bạn, nên giữ tế bào gốc tới khi có tế bào ngủ.',
            'Vi khuẩn để lâu sẽ tự chia đôi một lần. Con nào tới trước thì lo trước.',
        ],
        facts: [
            'Bạch cầu trung tính tung được tấm lưới bằng DNA. Các nhà khoa học mô tả nó lần đầu năm 2004.',
            'Lớp tế bào lót ruột được thay mới sau khoảng 3 đến 5 ngày.',
            'Năm 1882, Metchnikoff cắm một chiếc gai nhỏ vào ấu trùng sao biển trong suốt và thấy tế bào kéo tới vây quanh.',
            'Ngoài đời, đại thực bào vẫn ăn được nhiều vi khuẩn chưa có kháng thể. Có kháng thể thì dễ hơn nhiều.',
        ],
        who: 'Bạn thích game tay nhanh mắt tinh. Hai người cùng đội hoặc đấu nhau trên một máy.',
        time: 'Khoảng 5–12 phút mỗi lượt.',
        dare: 'Chuỗi x5 của Chip đây. Bạn nối dài hơn được không?',
        share: {
            question: 'Vì sao đại thực bào phải đợi vòng xanh rồi mới ăn vi khuẩn',
            topic: 'đội bạch cầu trong cơ thể',
            subject: 'Khoa học tự nhiên',
        },
        note: 'Đây là trò chơi, không phải lời khuyên y tế.',
    },
    en: {
        title: 'Chip and the White Cell Team: wait for the ring, then chain x5',
        dek: 'You are a hungry macrophage. Wait for the green ring, eat in a row, throw the net in time and keep eight cells awake.',
        story: [
            'Here is an odd job: eat all day and everyone thanks you. That is life as a macrophage!',
            'But you have to look first. A germ without a green ring is slippery. Bite it and you get dizzy and lose your chain. It happened to me more than once.',
            'Wait for the plasma cell to label them, then gulp five in a row. So satisfying!',
        ],
        steps: [
            'Drag, use the mouse or W A S D to move.',
            'The plasma cell beside you fires antibodies by itself. Enough antibodies and a germ gets a green ring.',
            'Green ring? Eat it. Eat several in a row to multiply points up to 5 times.',
            'Press the round button (E or Space) and a neutrophil throws a net that holds everyone in it for 3 seconds.',
            'Every 12 germs eaten bring a helper bubble. Touch it to use it.',
            'Keep germs away from the row of cells. When all eight are asleep, the round ends.',
        ],
        tips: [
            'Get close to a group but do not touch it yet. Antibodies go to nearby germs, so the whole group is soon ready.',
            'Throw the net at a crowd, then eat during the 3 still seconds. It is ready again after 9.',
            'Helpers always come in the same order: complement, neutrophil, stem cell. A bubble waits, so keep the stem cell until a cell falls asleep.',
            'Bacteria left alone will split once. Deal with the early ones first.',
        ],
        facts: [
            'Neutrophils can throw a net made of DNA. Scientists first described it in 2004.',
            'The cells lining the gut are replaced after about 3 to 5 days.',
            'In 1882 Metchnikoff put a tiny thorn into a see-through starfish larva and saw cells gather around it.',
            'In real life macrophages can also eat many bacteria without antibodies. With antibodies it is much easier.',
        ],
        who: 'Players with quick hands and sharp eyes. Two can team up or face each other on one device.',
        time: 'About 5–12 minutes a round.',
        dare: 'Here is Chip’s x5 chain. Can you make a longer one?',
        share: {
            question: 'Why does a macrophage wait for the green ring before it eats a germ',
            topic: 'the body’s white cell team',
            subject: 'science',
        },
        note: 'This is a game, not medical advice.',
    },
    cards: {
        zh: '你是饥饿的巨噬细胞：等绿圈出现，再连续吃出 5 倍连击。',
        es: 'Eres un macrófago con hambre: espera el anillo verde y encadena hasta x5.',
        hi: 'आप एक भूखे मैक्रोफेज हैं: हरे घेरे का इंतज़ार करें और x5 तक कड़ी बनाएँ।',
        ar: 'أنت بلعم كبير جائع: انتظر الحلقة الخضراء ثم اصنع سلسلة حتى ×5.',
        fr: 'Tu es un macrophage affamé : attends l’anneau vert, puis enchaîne jusqu’à x5.',
        pt: 'Você é um macrófago faminto: espere o anel verde e faça uma sequência de até x5.',
        ru: 'Вы голодный макрофаг: дождитесь зелёного кольца и соберите цепочку до x5.',
        ja: 'きみはおなかをすかせたマクロファージ。緑の輪を待って、x5までつなげよう。',
        ko: '여러분은 배고픈 대식세포! 초록 고리를 기다렸다가 x5까지 이어 먹어요.',
        it: 'Sei un macrofago affamato: aspetta l’anello verde e fai una serie fino a x5.',
    },
};

export default article;
