import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'red-blood-cell',
    text: {
        vi: {
            title: 'Hồng cầu',
            summary: 'Hồng cầu là tế bào máu hình đĩa lõm, chở oxygen từ phổi đi khắp cơ thể. Mỗi microlit máu có khoảng năm triệu hồng cầu.',
            body: `Máu đỏ là nhờ hồng cầu. Trong một giọt máu nhỏ xíu đã có hàng triệu hồng cầu, nhiều hơn hẳn mọi loại tế bào máu khác.

## Chiếc xe chở oxygen

Bên trong hồng cầu chứa đầy hemoglobin, một protein có sắt. Một hồng cầu có khoảng 300 triệu phân tử hemoglobin, và mỗi phân tử giữ được bốn phân tử oxygen.

- Ở phổi, hemoglobin nhận oxygen, máu có màu đỏ tươi.
- Tới các cơ quan, hemoglobin nhả oxygen ra, máu có màu đỏ sẫm.

Máu trong người bạn luôn đỏ, không bao giờ xanh, dù tĩnh mạch nhìn qua da có màu xanh.

## Vì sao lõm hai mặt?

Hình đĩa lõm có nhiều bề mặt hơn hình cầu cùng thể tích, nên oxygen vào ra nhanh hơn. Nó cũng dễ uốn, để chui qua những mao mạch rất hẹp.

## Không nhân

Khi trưởng thành, hồng cầu của người bỏ nhân đi để có thêm chỗ cho hemoglobin. Vì vậy nó không tự chia đôi được. Tuỷ xương làm hồng cầu mới, hơn hai triệu tế bào mỗi giây.

Hồng cầu sống tới khoảng 120 ngày. Sau đó đại thực bào dọn chúng và giữ lại sắt để dùng tiếp.

## Chăm sóc máu

Cơ thể cần sắt để làm hemoglobin. Sắt có trong thịt, cá, đậu và rau lá xanh. Nếu bạn hay mệt, hãy hỏi bác sĩ hoặc người lớn, đừng tự uống thuốc sắt.

## Gặp hồng cầu trong game

Trong Chip Hoà Cùng Nhịp Đập, những hồng cầu chở oxygen tới sáu cơ quan. Trong Chip Khám Phá Cơ Thể, bạn gặp chúng ở màn tim và mạch máu.
`,
            infobox: {
                'Loại': 'Tế bào máu',
                'Hình dáng': 'Đĩa lõm hai mặt',
                'Đường kính': 'Khoảng 7–8 micromet',
                'Nhân': 'Không có khi đã trưởng thành',
                'Thời gian sống': 'Tới 120 ngày',
                'Chở': 'Oxygen, nhờ hemoglobin',
            },
        },
        en: {
            title: 'Red blood cell',
            summary: 'Red blood cells are dimpled discs that carry oxygen from the lungs around the body. A microlitre of blood holds about five million.',
            body: `Blood is red because of red blood cells. Even a tiny drop holds millions of them, far more than any other kind of blood cell.

## An oxygen carrier

A red blood cell is packed with haemoglobin, a protein that contains iron. One cell has about 300 million haemoglobin molecules, and each of those can hold four oxygen molecules.

- In the lungs, haemoglobin picks up oxygen and blood turns bright red.
- In the organs, it lets the oxygen go and blood turns dark red.

Your blood is always red and never blue, even though veins look blue through the skin.

## Why the dimples?

A dimpled disc has more surface than a ball of the same volume, so oxygen moves in and out faster. It also bends easily, which helps it squeeze through very narrow capillaries.

## No nucleus

As it matures, a human red blood cell gives up its nucleus to make room for more haemoglobin. That means it cannot divide. Bone marrow makes new ones, more than two million every second.

A red blood cell lives for up to about 120 days. Macrophages then clear it away and save the iron.

## Looking after your blood

The body needs iron to make haemoglobin. Meat, fish, beans and leafy greens all contain it. If you often feel tired, ask a doctor or a grown-up, and do not take iron pills on your own.

## Red blood cells in our games

In Chip in Tune with the Heartbeat, red blood cells bring oxygen to six organs. In Chip Explores the Body you meet them in the heart and blood vessels.
`,
            infobox: {
                Type: 'Blood cell',
                Shape: 'Disc dimpled on both sides',
                Diameter: 'About 7–8 micrometres',
                Nucleus: 'None once mature',
                'Life span': 'Up to 120 days',
                Carries: 'Oxygen, using haemoglobin',
            },
        },
    },
    gameIds: ['g9k-heart-beat', 'g9k-chip-runner'],
    related: ['life/heart', 'life/immune-system', 'life/cell', 'glossary/red-blood-cell', 'glossary/capillary'],
    newsSlugs: ['heart-beat-guide'],
    sources: [
        { title: 'OpenStax Anatomy and Physiology 2e, 18.3 Erythrocytes', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/18-3-erythrocytes', accessed: '2026-12-24' },
        { title: 'OpenStax Biology 2e, 40.2 Components of the Blood', url: 'https://openstax.org/books/biology-2e/pages/40-2-components-of-the-blood', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
