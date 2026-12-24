import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'heart',
    text: {
        vi: {
            title: 'Tim và hệ tuần hoàn',
            summary: 'Tim là khối cơ có bốn ngăn, bơm máu đi hai vòng: một vòng qua phổi lấy oxygen, một vòng đưa oxygen tới khắp cơ thể.',
            body: `Đặt tay lên ngực trái, bạn sẽ thấy tim đang đập. Tim làm việc cả khi bạn ngủ, hơn 100.000 nhịp mỗi ngày.

## Bốn ngăn, một chiều

Tim có hai tâm nhĩ ở trên để nhận máu và hai tâm thất ở dưới để bơm máu đi. Giữa chúng có các van, giống cánh cửa chỉ mở một chiều. Tiếng "thịch thịch" bạn nghe được là tiếng các van đóng lại.

## Hai vòng máu

1. **Vòng qua phổi:** bên phải tim bơm máu tới phổi để nhận oxygen và nhả bớt CO₂.
2. **Vòng khắp cơ thể:** bên trái tim bơm máu giàu oxygen tới não, cơ, da và mọi cơ quan.

Hai bên bơm cùng một lượng máu, nhưng bên trái phải đẩy mạnh hơn nhiều vì đường xa hơn.

## Vì sao chạy thì tim đập nhanh?

Cơ bắp đang chạy cần nhiều oxygen hơn. Tim đập nhanh hơn và mỗi nhịp đẩy được nhiều máu hơn để theo kịp. Nghỉ một lúc, tim lại chậm dần.

Bạn thử nhé: đặt hai ngón tay lên cổ tay, đếm số nhịp trong 30 giây rồi nhân đôi.

## Ai hiểu ra đường đi của máu?

Thế kỷ 13, Ibn al-Nafis mô tả máu đi qua phổi. Năm 1628, William Harvey chứng tỏ máu chạy vòng tròn nhờ tim bơm.

## Giữ tim khoẻ

Vận động, ngủ đủ và ăn đa dạng đều tốt cho tim. Nếu bạn thấy đau ngực, chóng mặt hay tim đập lạ, hãy báo ngay cho người lớn và hỏi bác sĩ.

## Gặp tim trong game

Chip Hoà Cùng Nhịp Đập cho bạn chỉnh nhịp tim, nhịp thở theo lúc nghỉ, đi nhanh hay đá bóng.
`,
            infobox: {
                'Loại': 'Cơ quan',
                'Số ngăn': 'Bốn: hai tâm nhĩ, hai tâm thất',
                'Nhịp khi nghỉ': '60–100 lần mỗi phút, từ 10 tuổi trở lên',
                'Mỗi nhịp đẩy ra': 'Khoảng 70 mililit ở người lớn khi nghỉ',
                'Mỗi ngày': 'Hơn 100.000 nhịp',
            },
        },
        en: {
            title: 'Heart and circulation',
            summary: 'The heart is a muscle with four chambers. It pumps blood on two loops: one through the lungs for oxygen, one around the whole body.',
            body: `Put your hand on the left of your chest and you can feel your heart. It works even while you sleep, with more than 100,000 beats a day.

## Four chambers, one direction

Two atria at the top receive blood, and two ventricles below pump it out. Between them are valves, like doors that open only one way. The "lub-dub" you hear is the sound of valves closing.

## Two loops

1. **Through the lungs:** the right side sends blood to the lungs to pick up oxygen and drop off CO₂.
2. **Around the body:** the left side sends oxygen-rich blood to the brain, muscles, skin and every other organ.

Both sides pump the same amount, but the left side has to push much harder because the trip is longer.

## Why does it speed up when you run?

Running muscles need more oxygen. The heart beats faster and pushes out more blood with each beat to keep up. After a rest it slows down again.

Try this: put two fingers on your wrist, count the beats for 30 seconds and double the number.

## Who worked out where blood goes?

In the 13th century Ibn al-Nafis described how blood passes through the lungs. In 1628 William Harvey showed that blood travels in a circle, driven by the heart.

## Keeping your heart well

Moving about, sleeping enough and eating a mix of foods are all good for the heart. If you ever have chest pain, feel dizzy or notice a strange heartbeat, tell a grown-up straight away and ask a doctor.

## The heart in our games

Chip in Tune with the Heartbeat lets you set the heart rate and breathing for resting, fast walking or football.
`,
            infobox: {
                Type: 'Organ',
                Chambers: 'Four: two atria, two ventricles',
                'Resting rate': '60–100 beats a minute from age 10',
                'Pumped per beat': 'About 70 millilitres in a resting adult',
                'Per day': 'More than 100,000 beats',
            },
        },
    },
    gameIds: ['g9k-heart-beat'],
    related: ['life/red-blood-cell', 'life/neuron', 'life/immune-system', 'glossary/capillary'],
    newsSlugs: ['heart-beat-guide'],
    sources: [
        { title: 'OpenStax Anatomy and Physiology 2e, 19.1 Heart Anatomy', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/19-1-heart-anatomy', accessed: '2026-12-24' },
        { title: 'MedlinePlus (NIH), Pulse', url: 'https://medlineplus.gov/ency/article/003399.htm', accessed: '2026-12-24' },
        { title: 'Ibn Al-Nafis: Discoverer of the Pulmonary Circulation', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6077055', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
