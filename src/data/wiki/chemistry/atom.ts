import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'atom',
    text: {
        vi: {
            title: 'Nguyên tử',
            summary: 'Nguyên tử là hạt rất nhỏ tạo nên mọi chất quanh ta. Mỗi nguyên tử có một hạt nhân ở giữa và các electron ở xung quanh.',
            body: `Bàn, nước, không khí và cả bạn đều làm từ nguyên tử. Chúng nhỏ tới mức xếp 10 triệu nguyên tử thành hàng mới dài khoảng 1 milimet.

## Bên trong nguyên tử

| Hạt | Điện tích | Ở đâu |
| --- | --- | --- |
| Proton | Dương | Hạt nhân |
| Neutron | Không mang điện | Hạt nhân |
| Electron | Âm | Vùng quanh hạt nhân |

Hạt nhân nhỏ hơn cả nguyên tử khoảng 100.000 lần. Nếu nguyên tử to bằng một sân vận động, hạt nhân chỉ như một hạt vừng ở giữa sân. Vậy mà gần như toàn bộ khối lượng nằm ở đó.

Hình vẽ thường cho electron chạy vòng như hành tinh. Thật ra electron ở trong những vùng giống đám mây, không chạy theo đường tròn cố định.

## Số proton quyết định tên gọi

- 1 proton là hydrogen (H).
- 6 proton là carbon (C).
- 7 proton là nitrogen (N).
- 8 proton là oxygen (O).

Các loại nguyên tử khác nhau gọi là nguyên tố. Bảng tuần hoàn xếp 118 nguyên tố theo số proton.

## Mỗi nguyên tử có mấy "tay"?

Khi nối với nhau, nguyên tử góp chung electron. Trong các chất quen thuộc, hydrogen thường nối 1 liên kết, oxygen 2, nitrogen 3 và carbon 4. Người ta gọi con số ấy là hoá trị.

## Gặp nguyên tử trong game

Trong Chip Ghép Phân Tử, bạn kéo các nguyên tử chạm nhau sao cho đủ số "tay". Chip Nối Mạch Carbon thì xoay quanh carbon, nguyên tử giỏi nối nhất.
`,
            infobox: {
                'Loại': 'Hạt tạo nên vật chất',
                'Gồm có': 'Proton, neutron, electron',
                'Đường kính': 'Khoảng 0,1 nanomet',
                'Hạt nhân': 'Nhỏ hơn nguyên tử khoảng 100.000 lần',
                'Xác định nguyên tố': 'Số proton',
            },
        },
        en: {
            title: 'Atom',
            summary: 'Atoms are the tiny particles that make up everything around us. Each has a nucleus in the middle with electrons around it.',
            body: `Tables, water, air and you are all made of atoms. They are so small that 10 million in a row measure only about 1 millimetre.

## Inside an atom

| Particle | Charge | Where |
| --- | --- | --- |
| Proton | Positive | Nucleus |
| Neutron | None | Nucleus |
| Electron | Negative | Region around the nucleus |

The nucleus is about 100,000 times smaller than the whole atom. If the atom were as big as a stadium, the nucleus would be like a sesame seed in the middle. Yet almost all the mass is there.

Drawings often show electrons circling like planets. In fact they are found in cloud-like regions, not on fixed circles.

## The number of protons gives the name

- 1 proton is hydrogen (H).
- 6 protons is carbon (C).
- 7 protons is nitrogen (N).
- 8 protons is oxygen (O).

The different kinds of atom are called elements. The periodic table lists 118 of them in order of their protons.

## How many "hands" does an atom have?

When atoms join, they share electrons. In common substances hydrogen usually makes 1 bond, oxygen 2, nitrogen 3 and carbon 4. That number is called valence.

## Atoms in our games

In Chip Builds Molecules you drag atoms together until every "hand" is held. Chip Builds Carbon Chains is all about carbon, the best joiner of them all.
`,
            infobox: {
                Type: 'Building block of matter',
                'Made of': 'Protons, neutrons, electrons',
                Diameter: 'About 0.1 nanometres',
                Nucleus: 'About 100,000 times smaller than the atom',
                'Element set by': 'Number of protons',
            },
        },
    },
    gameIds: ['g9k-molecule-lab', 'g9k-carbon-chain'],
    related: ['chemistry/molecule', 'chemistry/chemical-reaction', 'chemistry/water-molecule', 'glossary/atom', 'glossary/valence'],
    newsSlugs: ['molecule-lab-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e, 2.3 Atomic Structure and Symbolism', url: 'https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism', accessed: '2026-12-24' },
        { title: 'OpenStax Chemistry 2e, 7.3 Lewis Symbols and Structures', url: 'https://openstax.org/books/chemistry-2e/pages/7-3-lewis-symbols-and-structures', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
