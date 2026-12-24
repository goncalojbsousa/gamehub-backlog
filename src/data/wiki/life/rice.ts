import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'rice',
    text: {
        vi: {
            title: 'Cây lúa',
            summary: 'Cây lúa (Oryza sativa) là loài cỏ cho ra hạt gạo. Người ta trồng lúa ở châu Á từ khoảng 9.000 năm trước.',
            body: `Bát cơm bắt đầu từ một loài cỏ. Lúa cùng họ với ngô, lúa mì, tre và cỏ ngoài sân.

## Một đời lúa

Giống lúa 120 ngày đi qua ba đoạn:

1. **Lớn lên**, khoảng 55 ngày: nảy mầm, thành cây mạ rồi đẻ nhánh.
2. **Làm bông**, khoảng 35 ngày: bông non lớn trong bẹ lá rồi trổ ra ngoài.
3. **Chín**, khoảng 30 ngày: đường từ lá đi vào hạt và thành tinh bột.

Nhiều giống lúa ở Việt Nam chín sớm hơn, chỉ khoảng 90–100 ngày.

## Vì sao lúa đứng được trong nước?

Rễ cây cũng cần oxygen. Bên trong thân và rễ lúa có những khoang rỗng chứa khí. Oxygen theo đó đi từ lá xuống rễ, nên rễ sống được trong bùn.

## Hoa lúa

Hoa lúa nhỏ, không có cánh hoa sặc sỡ và có sáu nhị. Lúa chủ yếu tự thụ phấn. Hạt gạo trắng là phần nội nhũ, chỗ cất tinh bột cho cây non.

## Lúa và con người

Dấu vết trồng lúa lâu đời nhất nằm ở vùng sông Dương Tử, khoảng 9.000 năm trước. Các nhà khoa học còn bàn về thời điểm chính xác. Ngày nay hơn một nửa dân số thế giới ăn cơm thường xuyên.

Năm 2005, bộ gene của lúa được công bố, dài khoảng 389 triệu cặp chữ.

## Gặp cây lúa trong game

Trong Chip Chăm Ruộng Lúa, bạn chăm một khóm lúa qua 120 ngày: giữ mực nước, đọc màu lá và gặt hạt giống cho vụ sau.
`,
            infobox: {
                'Tên khoa học': 'Oryza sativa',
                'Giới': 'Thực vật (Plantae)',
                'Họ': 'Hoà thảo (Poaceae)',
                'Kích thước': 'Cao khoảng 90–150 xentimet, tuỳ giống',
                'Nơi sống': 'Ruộng nước và nương, nhiều nhất ở châu Á',
                'Phần ta ăn': 'Nội nhũ của hạt',
            },
        },
        en: {
            title: 'Rice plant',
            summary: 'The rice plant (Oryza sativa) is the grass that gives us rice grains. People in Asia have grown it for about 9,000 years.',
            body: `A bowl of rice starts with a grass. Rice belongs to the same family as maize, wheat, bamboo and the grass in your yard.

## The life of a rice plant

A 120-day variety goes through three stages:

1. **Growing**, about 55 days: the seed sprouts, becomes a seedling and grows side shoots.
2. **Making the flower head**, about 35 days: it forms inside a leaf sheath, then pushes out.
3. **Ripening**, about 30 days: sugar from the leaves moves into the grain and becomes starch.

Many varieties grown in Vietnam ripen sooner, in about 90–100 days.

## How can rice stand in water?

Roots need oxygen too. Rice stems and roots contain hollow spaces filled with air. Oxygen travels down them from the leaves, so the roots can live in mud.

## Rice flowers

Rice flowers are small, with no showy petals and six stamens. Rice mostly pollinates itself. The white grain is the endosperm, the store of starch for the baby plant.

## Rice and people

The oldest traces of rice growing come from the Yangtze River area, about 9,000 years ago. Scientists still discuss the exact date. Today more than half of the world's people eat rice regularly.

The rice genome was published in 2005. It is about 389 million letter pairs long.

## Rice in our games

In Chip and the Rice Field you look after one rice plant for 120 days: keep the water right, read the leaf colour and save seed for the next season.
`,
            infobox: {
                'Scientific name': 'Oryza sativa',
                Kingdom: 'Plants (Plantae)',
                Family: 'Grasses (Poaceae)',
                Size: 'About 90–150 centimetres tall, depending on variety',
                Habitat: 'Flooded and dry fields, mostly in Asia',
                'Part we eat': 'Endosperm of the seed',
            },
        },
    },
    gameIds: ['g9k-rice-field'],
    related: ['life/photosynthesis', 'life/garden-pea', 'chemistry/glucose'],
    newsSlugs: ['rice-field-guide'],
    sources: [
        { title: 'Kew Royal Botanic Gardens, Asian rice', url: 'https://www.kew.org/plants/asian-rice', accessed: '2026-12-24' },
        { title: 'Assam Agricultural University, rice growth stages (based on IRRI material)', url: 'https://rkbassam.aau.ac.in/uploads/factsheets/pdf/66576da6e47e2.pdf', accessed: '2026-12-24' },
        { title: 'International Rice Genome Sequencing Project 2005, The map-based sequence of the rice genome', url: 'https://doi.org/10.1038/nature03895', accessed: '2026-12-24' },
        { title: 'Zuo et al. 2017, Dating rice remains through phytolith carbon-14 study', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC5488950/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
