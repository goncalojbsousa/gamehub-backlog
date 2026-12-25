import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'tardigrade',
    text: {
        vi: {
            title: 'Gấu nước',
            summary: 'Gấu nước (ngành Tardigrada) là động vật tám chân nhỏ hơn 1 milimet, có thể co lại và gần như ngừng sống khi môi trường quá khắc nghiệt.',
            body: `Gấu nước không phải gấu, và cũng không phải vi khuẩn. Nó là một con vật thật sự, có cơ, có não nhỏ, có tám chân ngắn mang móng, chỉ là nhỏ xíu.

## Ở đâu cũng gặp

Người ta tìm thấy gấu nước trong rêu trên tường, trong đất, dưới ao và cả ngoài biển. Các nhà khoa học đã đặt tên cho khoảng 1.500 loài. Loài sống trên cạn vẫn cần một màng nước mỏng quanh mình để hoạt động.

## Mẹo cuộn tròn

Khi nơi ở khô đi, nhiều loài gấu nước rụt đầu và chân, cuộn thành một viên nhỏ gọi là "tun". Lúc đó cơ thể gần như ngừng hoạt động. Khi có nước trở lại, nó duỗi ra và bò tiếp. Có trường hợp chúng chờ được nhiều năm.

Ở dạng này, gấu nước chịu được cái lạnh, cái khô và bức xạ mạnh hơn hẳn đa số động vật. Năm 2007, các nhà khoa học gửi gấu nước lên quỹ đạo Trái Đất, và một số cá thể vẫn sống sau khi trở về.

## Không phải bất tử

Lúc đang hoạt động bình thường, gấu nước cũng yếu như nhiều con vật nhỏ khác. Không phải loài nào cũng cuộn được, và cuộn quá lâu thì cũng chết.

## Gấu nước ăn gì?

Tuỳ loài: tảo, rêu, vi khuẩn, hoặc những con vật còn nhỏ hơn. Chúng dùng hai mũi kim nhỏ trong miệng để chọc rồi hút.

## Gặp gấu nước trong game

Trong Chip Soi Giọt Nước Màu, gấu nước là một trong những cư dân lớn nhất của giọt nước.
`,
            infobox: {
                'Tên khoa học': 'Tardigrada (một ngành, khoảng 1.500 loài)',
                'Giới': 'Động vật (Animalia)',
                'Kích thước': 'Thường khoảng 0,25–0,5 milimet',
                'Nơi sống': 'Rêu ẩm, đất, nước ngọt và biển',
                'Số chân': 'Tám',
            },
        },
        en: {
            title: 'Tardigrade (water bear)',
            summary: 'Tardigrades are eight-legged animals under a millimetre long that can curl up and almost stop living when conditions get too harsh.',
            body: `A water bear is not a bear, and it is not a bacterium either. It is a real animal with muscles, a small brain and eight stubby legs with claws. It just happens to be tiny.

## Found all over

Tardigrades turn up in moss on walls, in soil, in ponds and in the sea. Scientists have named about 1,500 species. Even the ones on land need a thin film of water around them to be active.

## The curl-up trick

When its home dries out, many a tardigrade pulls in its head and legs and shrinks into a small barrel called a "tun". Its body almost stops working. When water returns, it stretches out and walks on. Some have waited for years.

In this form, tardigrades cope with cold, dryness and radiation far better than most animals. In 2007 scientists sent some into orbit around Earth, and a number of them were still alive after they came back.

## Not immortal

While it is active, a tardigrade is as fragile as many other small animals. Not every species can make a tun, and one that waits too long will die.

## What do they eat?

It depends on the species: algae, moss, bacteria or even smaller animals. They pierce their food with two fine needles in the mouth and suck.

## Tardigrades in our games

In Chip and the Colorful Drop, the tardigrade is one of the biggest residents of the drop.
`,
            infobox: {
                'Scientific name': 'Tardigrada (a phylum of about 1,500 species)',
                Kingdom: 'Animals (Animalia)',
                Size: 'Usually about 0.25–0.5 millimetres',
                Habitat: 'Damp moss, soil, fresh water and sea',
                Legs: 'Eight',
            },
        },
    },
    gameIds: ['g9k-pond-drop'],
    related: ['life/paramecium', 'life/cell'],
    newsSlugs: ['pond-drop-guide'],
    sources: [
        { title: 'Chemobiosis reveals tardigrade tun formation is dependent on reversible cysteine oxidation', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC10793892/', accessed: '2026-12-24' },
        { title: 'At the Edge of Survival: Exploring the Frontiers of Tardigrade Extreme Stress Tolerance', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC13389832/', accessed: '2026-12-24' },
        { title: 'Tardigrades in Space Research: Past and Future', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5705745/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
