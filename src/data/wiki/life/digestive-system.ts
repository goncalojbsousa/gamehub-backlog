import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'digestive-system',
    text: {
        vi: {
            title: 'Hệ tiêu hoá',
            summary: 'Hệ tiêu hoá là con đường thức ăn đi qua, từ miệng tới ruột già. Trên đường đi, thức ăn được cắt nhỏ để cơ thể hấp thụ.',
            body: `Một miếng cơm bạn ăn trưa nay có thể ở trong bụng tới hơn một ngày. Cùng đi theo nó nhé.

## Năm chặng

1. **Miệng:** răng nghiền nhỏ, nước bọt bắt đầu cắt tinh bột.
2. **Thực quản:** cơ co bóp thành sóng, đẩy thức ăn xuống trong khoảng 10 giây. Sóng đó gọi là nhu động.
3. **Dạ dày:** trộn thức ăn với acid và pepsin, thường mất khoảng 2–5 giờ.
4. **Ruột non:** cắt nốt và hấp thụ phần lớn chất dinh dưỡng, khoảng 2–6 giờ.
5. **Ruột già:** hút thêm nước, và vi khuẩn có lợi lên men chất xơ. Chặng này lâu nhất, khoảng 10–59 giờ.

Các con số trên thay đổi tuỳ người và tuỳ món.

## Ba người giúp việc

- **Gan** tạo dịch mật.
- **Túi mật** cất mật giữa các bữa ăn. Mật chia giọt mỡ to thành giọt nhỏ.
- **Tuyến tuỵ** gửi enzyme vào đầu ruột non.

Thức ăn không đi qua ba nơi này. Chúng chỉ gửi dịch của mình vào ruột non.

## Vì sao ruột có nhiều nếp?

Mặt trong ruột non có nếp gấp, trên đó là lông ruột, trên nữa là vi nhung mao. Nhờ vậy bề mặt rộng khoảng 30 mét vuông, nhỏ hơn nửa sân cầu lông một chút. Nhiều sách cũ ghi con số lớn hơn nhiều.

## Ăn thế nào cho bụng vui?

Nhai kỹ, uống đủ nước, ăn rau quả và rửa tay trước khi ăn. Nếu đau bụng nhiều hoặc đau lâu, bạn hãy hỏi bác sĩ hoặc người lớn.

## Gặp hệ tiêu hoá trong game

Trong Chip Du Lịch Trong Bụng, bạn gắp từng món rồi theo nó đi hết con đường này.
`,
            infobox: {
                'Loại': 'Hệ cơ quan',
                'Đường đi': 'Miệng, thực quản, dạ dày, ruột non, ruột già',
                'Cơ quan hỗ trợ': 'Gan, túi mật, tuyến tuỵ',
                'Ruột non người lớn': 'Dài khoảng 3–5 mét',
                'Nơi hấp thụ chính': 'Ruột non',
            },
        },
        en: {
            title: 'Digestive system',
            summary: 'The digestive system is the path food takes from the mouth to the large intestine, being cut into pieces small enough to absorb.',
            body: `A mouthful of rice from lunch can stay inside you for more than a day. Let's follow it.

## Five stops

1. **Mouth:** teeth grind, and saliva begins to cut starch.
2. **Oesophagus:** muscles squeeze in waves and push food down in about 10 seconds. The waves are called peristalsis.
3. **Stomach:** mixes food with acid and pepsin, usually for about 2–5 hours.
4. **Small intestine:** finishes the cutting and absorbs most nutrients, about 2–6 hours.
5. **Large intestine:** takes up more water while helpful bacteria ferment fibre. This is the longest stop, about 10–59 hours.

These times vary from person to person and from meal to meal.

## Three helpers

- **The liver** makes bile.
- **The gallbladder** stores bile between meals. Bile breaks big drops of fat into small ones.
- **The pancreas** sends enzymes to the start of the small intestine.

Food does not pass through these three. They only send their juices into the small intestine.

## Why so many folds?

The inside of the small intestine is folded. On the folds are villi, and on the villi are microvilli. Together they give a surface of about 30 square metres, a little less than half a badminton court. Many older books give a much bigger number.

## Keeping your tummy happy

Chew well, drink enough water, eat fruit and vegetables, and wash your hands before meals. If your stomach hurts a lot or for a long time, ask a doctor or a grown-up.

## Digestion in our games

In Chip's Tummy Trip you pick each food and follow it along this whole path.
`,
            infobox: {
                Type: 'Organ system',
                Path: 'Mouth, oesophagus, stomach, small intestine, large intestine',
                Helpers: 'Liver, gallbladder, pancreas',
                'Adult small intestine': 'About 3–5 metres long',
                'Main absorption site': 'Small intestine',
            },
        },
    },
    gameIds: ['g9k-meal-journey'],
    related: ['life/enzyme', 'life/helicobacter-pylori', 'life/bacteria', 'chemistry/ph-scale', 'chemistry/glucose'],
    newsSlugs: ['meal-journey-guide'],
    sources: [
        { title: 'NIDDK (NIH), Your Digestive System & How it Works', url: 'https://www.niddk.nih.gov/health-information/digestive-diseases/digestive-system-how-it-works', accessed: '2026-12-24' },
        { title: 'OpenStax Anatomy and Physiology 2e, 23.7 Chemical Digestion and Absorption', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look', accessed: '2026-12-24' },
        { title: 'Helander and Fändriks 2014, Surface area of the digestive tract, revisited', url: 'https://pubmed.ncbi.nlm.nih.gov/24694282/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
