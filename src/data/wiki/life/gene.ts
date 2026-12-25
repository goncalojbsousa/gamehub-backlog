import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'gene',
    text: {
        vi: {
            title: 'Gene và di truyền',
            summary: 'Gene là một đoạn DNA mang thông tin, truyền từ bố mẹ sang con. Con người có khoảng 20.000 gene mã hoá protein.',
            body: `Vì sao em bé có mắt giống mẹ? Vì sao gieo hạt đậu thì mọc ra cây đậu? Câu trả lời bắt đầu từ gene.

## Gene là gì?

DNA giống một cuốn sách rất dài, viết bằng bốn chữ cái A, T, G, C. Mỗi gene là một đoạn trong sách đó. Nhiều gene chứa công thức làm một protein.

Con người có khoảng 20.000 gene như vậy. Phần mã hoá protein chỉ chiếm khoảng 1,5% toàn bộ DNA.

## Hai bản cho mỗi gene

Phần lớn gene của bạn có hai bản: một từ bố, một từ mẹ. Hai bản có thể hơi khác nhau. Mỗi phiên bản gọi là một allele.

- **Allele trội** chỉ cần một bản là thấy được.
- **Allele lặn** cần cả hai bản mới thấy được.

"Trội" không có nghĩa là tốt hơn hay phổ biến hơn.

## Khu vườn của Mendel

Gregor Mendel lai đậu Hà Lan nhiều năm và đếm từng hạt. Ông lai đậu hạt trơn với đậu hạt nhăn: đời con toàn hạt trơn. Cho đời con tự thụ phấn, hạt nhăn quay lại.

Ông đếm được 5.474 hạt trơn và 1.850 hạt nhăn, gần đúng 3 : 1. Ông công bố năm 1866, nhưng tới năm 1900 mọi người mới thật sự chú ý.

Năm 1990, các nhà khoa học tìm ra gene đứng sau hạt nhăn: hạt thiếu một enzyme làm tinh bột.

## Không phải mọi thứ đều do một gene

Chiều cao, màu da hay sức khoẻ chịu ảnh hưởng của rất nhiều gene, cùng với thức ăn, giấc ngủ và môi trường sống. Nếu bạn thắc mắc về sức khoẻ trong gia đình, hãy hỏi bác sĩ hoặc người lớn.

## Gặp gene trong game

Trong Chip Trồng Vườn Đậu, bạn lai đậu, đoán tỉ lệ rồi đếm 160 cây như Mendel.
`,
            infobox: {
                'Loại': 'Đoạn DNA mang thông tin',
                'Nằm ở': 'Nhiễm sắc thể',
                'Số gene mã hoá protein ở người': 'Khoảng 20.000',
                'Phiên bản khác nhau của một gene': 'Allele',
                'Người mở đường': 'Gregor Mendel, 1866',
            },
        },
        en: {
            title: 'Genes and heredity',
            summary: 'A gene is a stretch of DNA that carries information from parents to children. Humans have about 20,000 genes that code for proteins.',
            body: `Why does a baby have its mother's eyes? Why does a pea seed grow into a pea plant? The answer starts with genes.

## What is a gene?

DNA is like a very long book written with four letters: A, T, G and C. Each gene is a passage in that book. Many genes hold the recipe for a protein.

Humans have about 20,000 genes of that kind. The parts that code for protein make up only about 1.5% of all our DNA.

## Two copies of each

You have two copies of most genes, one from each parent. The copies can differ slightly. Each version is called an allele.

- **A dominant allele** shows with just one copy.
- **A recessive allele** needs both copies to show.

"Dominant" does not mean better or more common.

## Mendel's garden

Gregor Mendel crossed garden peas for years and counted every seed. He crossed round-seeded peas with wrinkled ones, and all the offspring had round seeds. When those plants pollinated themselves, wrinkled seeds came back.

He counted 5,474 round and 1,850 wrinkled, very close to 3 : 1. He published in 1866, but people only really took notice in 1900.

In 1990 scientists found the gene behind wrinkled seeds: the seeds lack an enzyme that makes starch.

## Not everything is one gene

Height, skin colour and health are shaped by many genes together with food, sleep and surroundings. If you wonder about health in your family, ask a doctor or a grown-up.

## Genes in our games

In Chip and the Pea Garden you cross peas, predict the ratio and count 160 plants, just as Mendel would.
`,
            infobox: {
                Type: 'Stretch of DNA that carries information',
                'Found on': 'Chromosomes',
                'Protein-coding genes in humans': 'About 20,000',
                'Different versions of a gene': 'Alleles',
                Pioneer: 'Gregor Mendel, 1866',
            },
        },
    },
    gameIds: ['g9k-pea-garden', 'g9k-leaf-cell'],
    related: ['life/garden-pea', 'life/cell', 'life/mitochondrion', 'glossary/gene', 'glossary/dna', 'glossary/mutation'],
    newsSlugs: ['pea-garden-guide'],
    sources: [
        { title: 'National Human Genome Research Institute (NIH), Gene', url: 'https://www.genome.gov/genetics-glossary/Gene', accessed: '2026-12-24' },
        { title: 'OpenStax Biology, 12.1 Mendel\'s Experiments and the Laws of Probability', url: 'https://openstax.org/books/biology/pages/12-1-mendels-experiments-and-the-laws-of-probability', accessed: '2026-12-24' },
        { title: 'Reid and Ross 2011, Mendel\'s Genes: Toward a Full Molecular Characterization', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3176118', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
