import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'helicobacter-pylori',
    text: {
        vi: {
            title: 'Vi khuẩn H. pylori',
            summary: 'H. pylori (Helicobacter pylori) là vi khuẩn xoắn sống được trong dạ dày rất chua, nhờ một enzyme làm vùng quanh nó bớt chua.',
            body: `Dạ dày chua tới mức phần lớn vi khuẩn không sống nổi. *H. pylori* là một ngoại lệ.

## Bí quyết sống chỗ chua

*H. pylori* có rất nhiều urease, một enzyme biến urea thành ammonia và carbon dioxide. Ammonia là một base, nên vùng ngay quanh vi khuẩn bớt chua đi.

Nó cũng không ở mãi giữa dòng acid. Với thân xoắn và chùm roi ở một đầu, nó bơi vào lớp chất nhầy sát thành dạ dày, nơi ít chua hơn nhiều.

## Tìm ra thế nào?

Nhiều người từng tin vi khuẩn không thể sống trong dạ dày. Năm 1982, Barry Marshall và Robin Warren ở Úc nuôi được *H. pylori* lần đầu tiên. Khám phá này đổi cách bác sĩ hiểu về bệnh loét dạ dày.

## Có đáng lo không?

Rất nhiều người trên thế giới mang *H. pylori*, và đa số không thấy triệu chứng gì. Ở một số người, nó gây viêm hoặc loét dạ dày. Bác sĩ có cách kiểm tra và điều trị.

Nếu bạn hay đau bụng, hãy hỏi bác sĩ hoặc người lớn. Đừng tự uống thuốc. Rửa tay và ăn uống sạch sẽ luôn là thói quen tốt.

## Gặp H. pylori trong game

Bạn gặp vi khuẩn này ở màn dạ dày trong Chip Và Đội Bạch Cầu, Chip Và Xe Tăng Tí Hon và Chip Khám Phá Cơ Thể.
`,
            infobox: {
                'Tên khoa học': 'Helicobacter pylori',
                'Giới hoặc miền': 'Miền Vi khuẩn (Bacteria)',
                'Hình dáng': 'Que cong hoặc xoắn, có roi ở một đầu',
                'Kích thước': 'Dài khoảng 2–4 micromet',
                'Nơi sống': 'Lớp nhầy trong dạ dày người',
                'Nuôi cấy lần đầu': 'Barry Marshall và Robin Warren, 1982',
            },
        },
        en: {
            title: 'H. pylori',
            summary: 'H. pylori (Helicobacter pylori) is a spiral bacterium that survives in the very acidic stomach by making its surroundings less acidic.',
            body: `The stomach is so acidic that most bacteria cannot survive there. *H. pylori* is an exception.

## The trick for an acid home

*H. pylori* carries a lot of urease, an enzyme that turns urea into ammonia and carbon dioxide. Ammonia is a base, so the space right around the bacterium becomes less acidic.

It does not stay out in the acid either. With its spiral body and a tuft of flagella at one end, it swims into the mucus next to the stomach wall, where it is far less acidic.

## How was it found?

Many people used to believe that bacteria could not live in the stomach. In 1982 Barry Marshall and Robin Warren in Australia grew *H. pylori* for the first time. Their discovery changed how doctors understand stomach ulcers.

## Should I worry?

A great many people around the world carry *H. pylori*, and most notice nothing. In some, it causes inflammation or ulcers in the stomach. Doctors can test for it and treat it.

If you often have stomach aches, ask a doctor or a grown-up. Do not take medicine on your own. Washing your hands and eating clean food are always good habits.

## H. pylori in our games

You meet it in the stomach levels of Chip and the White Cell Team, Chip and the Tiny Tank and Chip Explores the Body.
`,
            infobox: {
                'Scientific name': 'Helicobacter pylori',
                'Kingdom or domain': 'Domain Bacteria',
                Shape: 'Curved or spiral rod with flagella at one end',
                Size: 'About 2–4 micrometres long',
                Habitat: 'Mucus layer of the human stomach',
                'First grown in the lab': 'Barry Marshall and Robin Warren, 1982',
            },
        },
    },
    gameIds: ['g9k-immune-team', 'g9k-organ-tank', 'g9k-chip-runner'],
    related: ['life/bacteria', 'life/digestive-system', 'chemistry/ph-scale', 'life/escherichia-coli'],
    newsSlugs: ['immune-team-guide', 'organ-tank-guide'],
    sources: [
        { title: 'Helicobacter pylori: Morphology and Ultrastructure (NCBI Bookshelf)', url: 'https://www.ncbi.nlm.nih.gov/books/NBK2452/', accessed: '2026-12-24' },
        { title: 'Medical Microbiology (NCBI Bookshelf), Campylobacter and Helicobacter', url: 'https://www.ncbi.nlm.nih.gov/books/NBK8417/', accessed: '2026-12-24' },
        { title: 'NIH Record, Scientists Reveal Good, Bad and Ugly of H. pylori', url: 'https://nihrecord.nih.gov/2022/04/15/scientists-reveal-good-bad-and-ugly-h-pylori', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
