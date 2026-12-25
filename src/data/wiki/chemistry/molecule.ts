import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'molecule',
    text: {
        vi: {
            title: 'Phân tử và liên kết',
            summary: 'Phân tử là nhóm nguyên tử nối với nhau bằng cách góp chung electron. Đổi cách nối là thành một chất khác hẳn.',
            body: `Hai nguyên tử hydrogen và một nguyên tử oxygen nối lại thì thành nước. Nhóm nguyên tử nối với nhau như thế gọi là phân tử.

## Đọc một công thức

Công thức cho biết có những nguyên tử nào và bao nhiêu. Con số nhỏ đứng sau chữ nào thì đếm cho chữ đó.

| Công thức | Tên | Có gì |
| --- | --- | --- |
| H₂O | Nước | 2 H, 1 O |
| O₂ | Oxygen | 2 O |
| CO₂ | Carbon dioxide | 1 C, 2 O |
| CH₄ | Methane | 1 C, 4 H |
| NH₃ | Ammonia | 1 N, 3 H |

## Góp chung electron

Hai nguyên tử góp chung một cặp electron thì có liên kết đơn. Góp hai cặp là liên kết đôi, ba cặp là liên kết ba.

Giữa cùng hai loại nguyên tử, liên kết ba ngắn và bền hơn liên kết đôi, liên kết đôi lại ngắn và bền hơn liên kết đơn. Khí nitrogen N₂ có liên kết ba nên rất khó phản ứng.

## Không phải chất nào cũng là phân tử

Muối ăn không có phân tử riêng lẻ. Nó là một khối lớn gồm các ion natri và clo xếp xen kẽ. Kim loại như sắt cũng là một khối nguyên tử liền nhau.

## Cùng số nguyên tử, khác chất

Glucose và fructose đều là C₆H₁₂O₆, nhưng các nguyên tử nối theo cách khác nhau. Vì vậy chúng là hai loại đường khác nhau. Những chất như thế gọi là đồng phân.

## Gặp phân tử trong game

Chip Ghép Phân Tử cho bạn ghép H₂O, CO₂, CH₄ và nhiều chất khác. Chip Nối Mạch Carbon có 30 chất hữu cơ có thật.
`,
            infobox: {
                'Loại': 'Nhóm nguyên tử nối với nhau',
                'Giữ nhau bằng': 'Liên kết cộng hoá trị',
                'Nhỏ nhất': 'Hydrogen, H₂',
                'Kiểu liên kết': 'Đơn, đôi, ba',
            },
        },
        en: {
            title: 'Molecules and bonds',
            summary: 'A molecule is a group of atoms held together by sharing electrons. Join the atoms differently and you get a different substance.',
            body: `Join two hydrogen atoms to one oxygen atom and you have water. A group of atoms joined like that is called a molecule.

## Reading a formula

A formula tells you which atoms there are and how many. The small number counts the letter just before it.

| Formula | Name | What is in it |
| --- | --- | --- |
| H₂O | Water | 2 H, 1 O |
| O₂ | Oxygen | 2 O |
| CO₂ | Carbon dioxide | 1 C, 2 O |
| CH₄ | Methane | 1 C, 4 H |
| NH₃ | Ammonia | 1 N, 3 H |

## Sharing electrons

When two atoms share one pair of electrons, they have a single bond. Two pairs make a double bond, and three pairs a triple bond.

Between the same two kinds of atom, a triple bond is shorter and stronger than a double, and a double is shorter and stronger than a single. Nitrogen gas, N₂, has a triple bond, so it hardly reacts.

## Not everything is made of molecules

Table salt has no separate molecules. It is one big block of sodium and chloride ions stacked in turn. Metals such as iron are also continuous blocks of atoms.

## Same atoms, different substance

Glucose and fructose are both C₆H₁₂O₆, but their atoms are joined in different ways. That makes them two different sugars. Substances like these are called isomers.

## Molecules in our games

Chip Builds Molecules lets you put together H₂O, CO₂, CH₄ and more. Chip Builds Carbon Chains has 30 real organic compounds.
`,
            infobox: {
                Type: 'Group of joined atoms',
                'Held together by': 'Covalent bonds',
                Smallest: 'Hydrogen, H₂',
                'Kinds of bond': 'Single, double, triple',
            },
        },
    },
    gameIds: ['g9k-molecule-lab', 'g9k-carbon-chain'],
    related: ['chemistry/atom', 'chemistry/water-molecule', 'chemistry/carbon-dioxide', 'chemistry/polymer', 'glossary/molecule', 'glossary/chemical-bond'],
    newsSlugs: ['molecule-lab-guide', 'carbon-chain-guide'],
    sources: [
        { title: 'OpenStax Chemistry 2e, 7.3 Lewis Symbols and Structures', url: 'https://openstax.org/books/chemistry-2e/pages/7-3-lewis-symbols-and-structures', accessed: '2026-12-24' },
        { title: 'OpenStax Chemistry 2e, 7.5 Strengths of Ionic and Covalent Bonds', url: 'https://openstax.org/books/chemistry-2e/pages/7-5-strengths-of-ionic-and-covalent-bonds', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
