import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'chemistry',
    slug: 'glucose',
    text: {
        vi: {
            title: 'Glucose',
            summary: 'Glucose (C₆H₁₂O₆) là loại đường đơn mà cây làm ra nhờ quang hợp và tế bào của ta dùng để lấy năng lượng.',
            body: `Cơm, bánh mì, khoai lang đều được cơ thể cắt ra thành cùng một thứ: glucose. Đó là nhiên liệu quen thuộc nhất của tế bào.

## Sáu carbon thành vòng

Glucose có 6 carbon, 12 hydrogen và 6 oxygen. Trong nước, phần lớn phân tử glucose cuộn lại thành vòng. Trên giấy, ta cũng hay vẽ dạng mạch hở cho dễ đếm.

Fructose trong quả ngọt có cùng công thức nhưng nối khác, nên là một loại đường khác.

## Từ lá cây tới tế bào của bạn

1. Lá dùng ánh sáng để làm ra đường.
2. Cây nối nhiều glucose thành tinh bột và cất trong hạt, củ.
3. Bạn ăn cơm, enzyme cắt tinh bột trở lại thành glucose.
4. Glucose qua ruột non vào máu, tới mọi tế bào.
5. Tế bào lấy năng lượng từ glucose để tạo ATP.

## Cùng viên gạch, hai món khác nhau

Tinh bột và cellulose đều nối từ glucose. Khác nhau ở kiểu nối, nên ta tiêu hoá được tinh bột nhưng không tiêu hoá được cellulose, phần xơ của rau.

## Glucose trong máu

Não dùng rất nhiều glucose. Cơ thể giữ lượng đường trong máu khá ổn định nhờ các hormone như insulin.

Ăn nhiều kẹo và nước ngọt không tốt cho răng và sức khoẻ. Nếu bạn thắc mắc về đường huyết, hãy hỏi bác sĩ hoặc người lớn.

## Gặp glucose trong game

Bạn nối glucose từ từng nguyên tử carbon trong Chip Nối Mạch Carbon, làm ra đường trong Chip Thăm Tế Bào Lá và cắt tinh bột trong Chip Du Lịch Trong Bụng.
`,
            infobox: {
                'Công thức': 'C₆H₁₂O₆',
                'Loại': 'Đường đơn (monosaccharide)',
                'Khối lượng phân tử': '180,16 g/mol',
                'Tan trong nước': 'Có, tan tốt',
                'Có nhiều trong': 'Quả nho chín, mật ong; trong máu cũng có',
                'Vai trò': 'Nguồn năng lượng của tế bào',
            },
        },
        en: {
            title: 'Glucose',
            summary: 'Glucose (C₆H₁₂O₆) is a simple sugar that plants make by photosynthesis and that our cells use as a source of energy.',
            body: `Rice, bread and sweet potatoes are all cut by your body into the same thing: glucose. It is the most familiar fuel a cell can use.

## Six carbons in a ring

Glucose has 6 carbons, 12 hydrogens and 6 oxygens. In water, most glucose molecules curl up into a ring. On paper we often draw the open chain because it is easier to count.

Fructose, found in sweet fruit, has the same formula but is joined differently, so it is a different sugar.

## From a leaf to your cells

1. A leaf uses light to make sugar.
2. The plant joins many glucoses into starch and stores it in seeds and roots.
3. You eat rice, and enzymes cut the starch back into glucose.
4. Glucose passes through the small intestine into the blood and reaches every cell.
5. Cells take the energy in glucose to make ATP.

## Same brick, two buildings

Starch and cellulose are both chains of glucose. Only the way they are joined differs. That is why we can digest starch but not cellulose, the fibre in vegetables.

## Glucose in the blood

The brain uses a lot of glucose. The body keeps blood sugar fairly steady with hormones such as insulin.

Too many sweets and fizzy drinks are bad for your teeth and your health. If you have a question about blood sugar, ask a doctor or a grown-up.

## Glucose in our games

You build glucose carbon by carbon in Chip Builds Carbon Chains, make sugar in Chip Visits a Leaf Cell and cut starch in Chip's Tummy Trip.
`,
            infobox: {
                Formula: 'C₆H₁₂O₆',
                Type: 'Simple sugar (monosaccharide)',
                'Molar mass': '180.16 g/mol',
                'Dissolves in water': 'Yes, easily',
                'Plenty in': 'Ripe grapes and honey; also found in blood',
                Role: 'Energy source for cells',
            },
        },
    },
    gameIds: ['g9k-carbon-chain', 'g9k-leaf-cell', 'g9k-meal-journey'],
    related: ['life/photosynthesis', 'life/mitochondrion', 'chemistry/polymer', 'life/digestive-system'],
    newsSlugs: ['carbon-chain-guide'],
    sources: [
        { title: 'OpenStax Biology 2e, 3.2 Carbohydrates', url: 'https://openstax.org/books/biology-2e/pages/3-2-carbohydrates', accessed: '2026-12-24' },
        { title: 'PubChem (NIH), D-Glucose', url: 'https://pubchem.ncbi.nlm.nih.gov/compound/D-Glucose', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
