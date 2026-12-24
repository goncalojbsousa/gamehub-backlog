import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'garden-pea',
    text: {
        vi: {
            title: 'Đậu Hà Lan',
            summary: 'Đậu Hà Lan (Pisum sativum) là cây leo họ Đậu, được trồng từ khoảng 9.000 năm trước và nổi tiếng nhờ khu vườn của Mendel.',
            body: `Những hạt đậu tròn xanh trong đĩa cơm chiên từng giúp con người hiểu ra luật di truyền.

## Cây leo có tay

Đầu lá của đậu Hà Lan có tua cuốn. Tua quấn vào giàn để cây leo lên phía nắng. Thật ra tua cuốn là lá chét đã biến đổi. Ở cây có gene Tl bị hỏng, tua lại mọc thành lá chét.

Thân cây rỗng và yếu, nên giống cao cần có giàn.

## Người bạn dưới rễ

Rễ đậu có những nốt nhỏ. Trong nốt là vi khuẩn Rhizobium. Vi khuẩn lấy nitơ từ không khí cho cây, còn cây cho vi khuẩn đường. Nhờ vậy đất trồng đậu thường có thêm đạm.

## Từ vùng Lưỡi liềm Màu mỡ

Đậu Hà Lan là một trong những cây trồng cổ nhất. Con người đã trồng nó ở Tây Á khoảng 9.000 năm trước. Vì vậy cái tên "Hà Lan" không có nghĩa là cây có gốc ở nước Hà Lan.

## Vì sao Mendel chọn đậu?

- Cây lớn nhanh và cho nhiều hạt.
- Đậu tự thụ phấn, nên giữ giống thuần rất dễ.
- Nhiều đặc điểm có đúng hai kiểu rõ ràng: hạt trơn hay nhăn, hoa tím hay trắng, cây cao hay thấp.

## Gặp đậu Hà Lan trong game

Trong Chip Trồng Vườn Đậu, bạn lai các giống, đếm đời con rồi tìm giống thuần chủng.
`,
            infobox: {
                'Tên khoa học': 'Pisum sativum',
                'Tên mới một số nơi dùng': 'Lathyrus oleraceus',
                'Giới': 'Thực vật (Plantae)',
                'Họ': 'Đậu (Fabaceae)',
                'Kích thước': 'Dài khoảng 0,3–3 mét, tuỳ giống',
                'Nơi sống': 'Vườn và ruộng nơi mát mẻ',
                'Nhiễm sắc thể': '14, xếp thành 7 cặp',
            },
        },
        en: {
            title: 'Garden pea',
            summary: 'The garden pea (Pisum sativum) is a climbing legume grown for about 9,000 years, and famous for its part in Mendel\'s garden.',
            body: `The round green peas in your fried rice once helped people discover the rules of heredity.

## A climber with hands

Pea leaves end in tendrils. They curl around a support so that the plant can climb towards the sun. Tendrils are really changed leaflets. In plants with a broken Tl gene, they grow as leaflets again.

The stem is hollow and weak, so tall varieties need something to climb.

## Friends underground

Pea roots carry small lumps called nodules, home to Rhizobium bacteria. The bacteria take nitrogen from the air for the plant, and the plant gives them sugar. Soil where peas have grown is often richer in nitrogen.

## Out of the Fertile Crescent

The pea is one of the oldest crops. People were growing it in western Asia about 9,000 years ago.

## Why did Mendel choose peas?

- They grow fast and give many seeds.
- They pollinate themselves, so it is easy to keep a line pure.
- Many features come in exactly two clear forms: round or wrinkled seeds, purple or white flowers, tall or short plants.

## Peas in our games

In Chip and the Pea Garden you cross varieties, count the offspring and track down the pure lines.
`,
            infobox: {
                'Scientific name': 'Pisum sativum',
                'Newer name used by some': 'Lathyrus oleraceus',
                Kingdom: 'Plants (Plantae)',
                Family: 'Legumes (Fabaceae)',
                Size: 'About 0.3–3 metres long, depending on variety',
                Habitat: 'Gardens and fields in cool weather',
                Chromosomes: '14, in 7 pairs',
            },
        },
    },
    gameIds: ['g9k-pea-garden'],
    related: ['life/gene', 'life/rice', 'life/bacteria'],
    newsSlugs: ['pea-garden-guide'],
    sources: [
        { title: 'USDA Plants Database, Pea Plant Fact Sheet', url: 'https://plants.sc.egov.usda.gov/DocumentLibrary/factsheet/pdf/fs_pisa6.pdf', accessed: '2026-12-24' },
        { title: 'Trněný et al. 2018, Molecular Evidence for Two Domestication Events in the Pea Crop', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6265838/', accessed: '2026-12-24' },
        { title: 'Hofer et al. 2009, Tendril-less Regulates Tendril Formation in Pea Leaves', url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2660626/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
