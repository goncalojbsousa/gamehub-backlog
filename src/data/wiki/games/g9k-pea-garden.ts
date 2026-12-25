import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'g9k-pea-garden',
    text: {
        vi: {
            title: 'Chip Trồng Vườn Đậu',
            summary: 'Chip Trồng Vườn Đậu là game lai đậu Hà Lan: chọn cây bố mẹ, đoán tỉ lệ đời con, đếm 160 cây rồi tìm giống thuần chủng qua năm vụ.',
            body: `Chip Trồng Vườn Đậu là game làm vườn và lai giống. Bạn chọn hai cây đậu Hà Lan, đoán xem đời con trông ra sao, rồi gieo 160 cây để đếm thử. Cách làm giống Gregor Mendel, người từng đếm từng hạt, từng cây đậu.

## Cách chơi

Mọi thao tác đều là bấm, trên máy tính hay điện thoại cũng vậy.

- Tab "Vườn": chạm vào cây để tưới và nhận hạt. Dùng hạt để nâng cấp giàn leo, đất, nhà kính và mở luống mới.
- Tab "Lai giống": chạm cây mẹ rồi chạm cây bố. Chạm hai lần vào cùng một cây thì cây đó tự thụ phấn. Bạn có thể đoán tỉ lệ trước khi gieo.
- Tab "Kho hạt": chọn giống đã có để trồng vào luống.
- Tab "Kết vụ": từ 8 sao là kết vụ được. Đạt 18 sao thì mở vụ sau.

Có năm vụ, mỗi vụ 30 sao: một tính trạng, hai tính trạng, lai phân tích, gene liên kết và di truyền quần thể.

## Mẹo cho người mới

- **Cứ đoán trước khi gieo.** Đoán đúng được thêm hạt, bằng 20 giây thu hoạch của cả vườn. Đoán sai không mất gì.
- **Bấm "Gieo thử đời con" để tìm giống thuần chủng.** Hai cây hoa tím nhìn giống hệt nhau, nhưng chỉ cây AA cho toàn con hoa tím khi tự thụ phấn.
- **Muốn biết một cây giấu gì, hãy lai với cây lặn.** Tính trạng lặn hiện ra ở đời con là cây kia có mang nó.
- **Thu hạt thì trồng giống thuần chủng.** Cần hạt hoa trắng, cây aa cho toàn hạt đúng loại, còn cây Aa tự thụ phấn chỉ cho khoảng một phần tư.

## Học được gì

Bạn thấy tỉ lệ 3 : 1 hiện ra từ những con số đếm được, và hiểu ô Punnett dùng để làm gì. Số đếm thật luôn lệch lí thuyết một chút; đếm càng nhiều thì càng gần. Game đã đơn giản hoá: cây lớn trong vài giây, và hai gene liên kết được đặt xa nhau hơn ngoài đời để dễ thấy.

## Dành cho ai

Hợp với bạn đang học di truyền, từ người mới gặp chữ "allele" tới người ôn phần quần thể. Vụ đầu chỉ có màu hoa và chiều cao, nên bạn nhỏ thích làm vườn cũng thử được.

## Câu hỏi thường gặp

**Kết quả đếm có quyết định thắng thua không?** Không. Bạn có được cây nào là do cách chọn cây bố mẹ. Số đếm chỉ để so với lí thuyết.
`,
            infobox: { 'Chế độ': '1 người', 'Số màn': '5 vụ', 'Điểm': '0–30 sao mỗi vụ' },
        },
        en: {
            title: 'Chip and the Pea Garden',
            summary: 'Chip and the Pea Garden is a plant-breeding game: choose parent peas, predict the young, count 160 plants and find pure lines over five seasons.',
            body: `Chip and the Pea Garden is a game of gardening and breeding. You choose two garden peas, predict what their young will look like, then sow 160 plants and count them. Gregor Mendel worked much the same way, counting peas seed by seed and plant by plant.

## How to play

Everything is done by tapping, on a computer or a phone alike.

- "Garden" tab: tap plants to water them and gather seeds. Spend seeds on the trellis, soil, greenhouse and new beds.
- "Cross" tab: tap the mother plant, then the father. Tap the same plant twice and it pollinates itself. You may predict a share before sowing.
- "Seeds" tab: pick a line you already have and plant it in a bed.
- "Finish" tab: from 8 stars you can end the season. Reaching 18 opens the next one.

There are five seasons of 30 stars each: one trait, two traits, the test cross, linked genes and population genetics.

## Tips for new players

- **Always predict before you sow.** A right answer brings bonus seeds worth 20 seconds of the whole garden's harvest. A wrong one costs nothing.
- **Press "Test their young" to find a pure line.** Two purple plants can look identical, but only an AA plant gives nothing but purple young when it selfs.
- **To see what a plant hides, cross it with the recessive one.** If the recessive look turns up in the young, the other parent was carrying it.
- **Use pure lines when you need seed.** For white flowers, an aa plant gives only the right seed, while an Aa plant that selfs gives about a quarter.

## What you can learn

You watch a 3 to 1 ratio appear out of real counting and see what a Punnett square is for. Counts always stray a little from theory; the more you count, the closer they get. The game simplifies: plants grow in seconds, and two linked genes sit further apart than in life so the effect is easy to see.

## Who is it for?

Students of genetics, from those who have just met the word "allele" to those revising populations. The first season has only flower colour and height, so younger gardeners can try it too.

## Common questions

**Do the counts decide whether I win?** No. The plants you get depend on the parents you choose. The counts are there to compare with theory.
`,
            infobox: { Modes: '1 player', Seasons: '5', Score: '0–30 stars per season' },
        },
    },
    gameIds: ['g9k-pea-garden'],
    newsSlugs: ['pea-garden-guide'],
    related: [],
    sources: [
        { title: 'Mendel 1866, English translation of his paper on plant hybrids (Iowa State University)', url: 'https://www.agron.iastate.edu/madan/files/2023/10/Mendels-Seminal-Paper-in-Plant-Hybridization.pdf', accessed: '2026-12-22' },
        { title: 'Mendel’s Experiments and the Laws of Probability, Biology, OpenStax', url: 'https://openstax.org/books/biology/pages/12-1-mendels-experiments-and-the-laws-of-probability', accessed: '2026-12-22' },
        { title: 'Hofer et al. (2009), Tendril-less regulates tendril formation in pea leaves. The Plant Cell', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2660626', accessed: '2026-12-22' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
