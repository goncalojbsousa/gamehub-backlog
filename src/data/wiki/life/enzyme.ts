import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'enzyme',
    text: {
        vi: {
            title: 'Enzyme',
            summary: 'Enzyme là chất giúp phản ứng trong cơ thể sống diễn ra nhanh hơn nhiều. Phần lớn là protein, và mỗi enzyme chỉ hợp với một số chất.',
            body: `Nhai một miếng cơm thật lâu, bạn sẽ thấy hơi ngọt. Đó là nhờ amylase, một enzyme trong nước bọt, đang cắt tinh bột thành đường.

## Enzyme làm gì?

Mọi phản ứng đều cần một cú hích năng lượng để bắt đầu. Enzyme làm cú hích đó nhỏ lại, nên phản ứng nhanh hơn. Xong việc, enzyme không bị dùng mất mà làm tiếp với phân tử khác.

## Vừa khít như tay với găng

Trên enzyme có một chỗ lõm gọi là trung tâm hoạt động. Chất nào vừa chỗ đó thì enzyme mới làm việc với nó. Khi chất tới, enzyme còn uốn mình một chút cho khít hơn.

Vì thế amylase cắt tinh bột, nhưng không cắt protein hay chất béo.

## Enzyme cũng kén chỗ

- **Nóng quá** thì enzyme mất hình dạng và ngừng làm việc. Người ta gọi là biến tính.
- **pH không hợp** cũng vậy. Pepsin ở dạ dày làm việc tốt nhất ở pH khoảng 1,5–2 và gần như ngừng khi pH trên 6.

Có vi khuẩn sống ở suối nước nóng mang enzyme chịu được nước gần sôi.

## Vài enzyme quen mặt

| Enzyme | Ở đâu | Việc |
| --- | --- | --- |
| Amylase | Nước bọt, dịch tuỵ | Cắt tinh bột |
| Pepsin | Dạ dày | Cắt protein |
| Lipase | Dịch tuỵ | Cắt chất béo |
| Lactase | Thành ruột non | Cắt đường của sữa |
| Rubisco | Lục lạp | Gắn CO₂ |

## Ai tìm ra?

Năm 1833, Anselme Payen và Jean-François Persoz tách được diastase từ mạch nha. Đó là enzyme đầu tiên được tìm ra.

## Gặp enzyme trong game

Trong Chip Du Lịch Trong Bụng, bạn nhỏ đúng enzyme vào đúng chỗ. Trong Chip Thăm Tế Bào Lá, tab Enzyme giúp từng bước của tế bào nhanh hơn.
`,
            infobox: {
                'Loại': 'Chất xúc tác sinh học',
                'Làm từ': 'Phần lớn là protein, một số là RNA',
                'Chỗ làm việc': 'Trung tâm hoạt động',
                'Bị ảnh hưởng bởi': 'Nhiệt độ và pH',
                'Ví dụ': 'Amylase, pepsin, lipase, Rubisco',
            },
        },
        en: {
            title: 'Enzyme',
            summary: 'An enzyme makes reactions in living things run much faster. Most enzymes are proteins, and each one works only with certain substances.',
            body: `Chew a mouthful of rice for a long time and it starts to taste a little sweet. That is amylase, an enzyme in your saliva, cutting starch into sugar.

## What does an enzyme do?

Every reaction needs a push of energy to get going. An enzyme makes that push smaller, so the reaction goes faster. The enzyme is not used up; it moves on to the next molecule.

## A snug fit

Every enzyme has a hollow called the active site. It works only with substances that fit there. When the right one arrives, the enzyme even bends a little to hold it better.

That is why amylase cuts starch but not protein or fat.

## Enzymes are choosy about places

- **Too much heat** makes an enzyme lose its shape and stop working. This is called denaturing.
- **The wrong pH** does the same. Pepsin in the stomach works best at about pH 1.5–2 and almost stops above pH 6.

Some bacteria from hot springs have enzymes that cope with nearly boiling water.

## Some familiar enzymes

| Enzyme | Where | Job |
| --- | --- | --- |
| Amylase | Saliva, pancreatic juice | Cuts starch |
| Pepsin | Stomach | Cuts protein |
| Lipase | Pancreatic juice | Cuts fat |
| Lactase | Wall of the small intestine | Cuts milk sugar |
| Rubisco | Chloroplasts | Grabs CO₂ |

## Who found the first one?

In 1833 Anselme Payen and Jean-François Persoz separated diastase from malt. It was the first enzyme ever found.

## Enzymes in our games

In Chip's Tummy Trip you drop the right enzyme in the right place. In Chip Visits a Leaf Cell, the Enzymes tab speeds up each step of the cell.
`,
            infobox: {
                Type: 'Biological catalyst',
                'Made of': 'Mostly protein, some are RNA',
                'Work spot': 'Active site',
                'Affected by': 'Temperature and pH',
                Examples: 'Amylase, pepsin, lipase, Rubisco',
            },
        },
    },
    gameIds: ['g9k-meal-journey', 'g9k-leaf-cell'],
    related: ['life/digestive-system', 'life/cell', 'chemistry/ph-scale', 'chemistry/chemical-reaction', 'glossary/enzyme', 'glossary/catalyst'],
    newsSlugs: ['meal-journey-guide'],
    sources: [
        { title: 'OpenStax Biology 2e, 6.5 Enzymes', url: 'https://openstax.org/books/biology-2e/pages/6-5-enzymes', accessed: '2026-12-24' },
        { title: 'OpenStax Biology 2e, 3.4 Proteins', url: 'https://openstax.org/books/biology-2e/pages/3-4-proteins', accessed: '2026-12-24' },
        { title: 'OpenStax Anatomy and Physiology 2e, 23.7 Chemical Digestion and Absorption', url: 'https://openstax.org/books/anatomy-and-physiology-2e/pages/23-7-chemical-digestion-and-absorption-a-closer-look', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
