import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'polymer',
    text: {
        vi: {
            title: 'Polymer',
            summary: 'Polymer là phân tử rất dài, nối từ nhiều mắt xích nhỏ lặp lại. Nhựa, cao su, tơ tằm, tinh bột và DNA đều là polymer.',
            body: `Hãy nghĩ tới một chuỗi hạt rất dài. Mỗi hạt là một phân tử nhỏ, còn cả chuỗi là polymer. Chữ "poly" nghĩa là nhiều.

## Hai cách nối

- **Trùng hợp:** liên kết đôi của các phân tử nhỏ mở ra và nối tay nhau. Ethylene thành polyethylene (PE) theo cách này. Một mạch PE có thể có tới 200.000 mắt xích.
- **Trùng ngưng:** hai đầu gặp nhau, nối lại và tách ra một phân tử nhỏ, thường là nước. Nylon-6,6 được làm theo cách này.

## Polymer quanh bạn

| Polymer | Mắt xích | Gặp ở đâu |
| --- | --- | --- |
| Polyethylene (PE) | Ethylene | Túi, chai mềm |
| Polypropylene (PP) | Propylene | Hộp đựng cơm |
| PET | Ethylene glycol và terephthalic acid | Chai nước |
| Tinh bột | Glucose | Gạo, khoai |
| Cellulose | Glucose | Bông, giấy |
| Tơ tằm | Amino acid | Áo lụa |

## Cách xếp mạch tạo nên tính chất

Mạch cao su cuộn lại nên kéo ra rồi co về được. Mạch nylon được kéo thẳng và xếp sát nhau nên sợi rất chắc.

## Ý tưởng từng bị nghi ngờ

Khoảng năm 1920, Hermann Staudinger cho rằng cao su và tinh bột là những phân tử khổng lồ. Nhiều nhà hoá học khi đó không tin. Về sau thí nghiệm cho thấy ông đúng.

## Nhựa và môi trường

Nhựa bền là điểm mạnh, cũng là điểm yếu: nhiều loại nằm lại trong đất và biển rất lâu. Dùng lại hộp và túi, bỏ rác đúng chỗ là cách ai cũng làm được. Đừng đốt nhựa, vì khói của nó độc.

## Gặp polymer trong game

Trong Chip Nối Mạch Carbon, bạn xâu các phân tử thành 10 loại polymer rồi chọn đúng vật liệu để làm đồ dùng.
`,
            infobox: {
                'Loại': 'Phân tử rất dài',
                'Mắt xích ban đầu': 'Monomer',
                'Polymer thiên nhiên': 'Tinh bột, cellulose, tơ tằm, cao su, DNA',
                'Polymer tổng hợp': 'PE, PP, PVC, PET, nylon',
                'Người đặt nền móng': 'Hermann Staudinger, thập niên 1920',
            },
        },
        en: {
            title: 'Polymer',
            summary: 'A polymer is a very long molecule made of many small repeating links. Plastics, rubber, silk, starch and DNA are all polymers.',
            body: `Think of a very long string of beads. Each bead is a small molecule, and the whole string is a polymer. "Poly" means many.

## Two ways to join

- **Addition:** the double bonds of small molecules open up and link hands. Ethylene becomes polyethylene (PE) this way. One PE chain can have up to 200,000 links.
- **Condensation:** two ends meet, join and let go of a small molecule, often water. Nylon-6,6 is made this way.

## Polymers around you

| Polymer | Links | Where you find it |
| --- | --- | --- |
| Polyethylene (PE) | Ethylene | Bags, squeezy bottles |
| Polypropylene (PP) | Propylene | Lunch boxes |
| PET | Ethylene glycol and terephthalic acid | Water bottles |
| Starch | Glucose | Rice, potatoes |
| Cellulose | Glucose | Cotton, paper |
| Silk | Amino acids | Silk clothes |

## How the chains lie makes the difference

Rubber chains are coiled, so they stretch and spring back. Nylon chains are pulled straight and packed close, so the fibre is very strong.

## An idea people doubted

Around 1920 Hermann Staudinger suggested that rubber and starch were giant molecules. Many chemists at the time did not believe it. Later experiments showed he was right.

## Plastics and nature

Plastic lasts, which is both its strength and its weakness: many kinds stay in soil and sea for a very long time. Reusing boxes and bags and putting rubbish in the right bin are things anyone can do. Never burn plastic, because the smoke is poisonous.

## Polymers in our games

In Chip Builds Carbon Chains you string molecules into 10 kinds of polymer, then choose the right material for everyday objects.
`,
            infobox: {
                Type: 'Very long molecule',
                'Starting link': 'Monomer',
                'Natural polymers': 'Starch, cellulose, silk, rubber, DNA',
                'Synthetic polymers': 'PE, PP, PVC, PET, nylon',
                'Founder of the field': 'Hermann Staudinger, 1920s',
            },
        },
    },
    gameIds: ['g9k-carbon-chain'],
    related: ['chemistry/molecule', 'chemistry/glucose', 'life/enzyme', 'glossary/polymer'],
    newsSlugs: ['carbon-chain-guide'],
    sources: [
        { title: 'OpenStax Organic Chemistry, 31.1 Chain-Growth Polymers', url: 'https://openstax.org/books/organic-chemistry/pages/31-1-chain-growth-polymers', accessed: '2026-12-24' },
        { title: 'OpenStax Organic Chemistry, 8.10 Radical Additions to Alkenes: Chain-Growth Polymers', url: 'https://openstax.org/books/organic-chemistry/pages/8-10-radical-additions-to-alkenes-chain-growth-polymers', accessed: '2026-12-24' },
        { title: 'American Chemical Society, Hermann Staudinger and the Foundation of Polymer Science', url: 'https://acs.org/education/whatischemistry/landmarks/staudingerpolymerscience.html', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
