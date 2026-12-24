import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'raw-dough-and-pets',
    text: {
        vi: {
            title: 'Bột bánh sống và chó mèo',
            summary: 'Bột bánh sống có men nở ra trong bụng chó mèo và tạo ra cồn. Đây là trường hợp khẩn cấp.',
            body: `Bột đang ủ trên bếp vừa ấm vừa thơm, nên rất dễ bị ăn vụng.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Dạ dày ấm nên men tiếp tục làm việc. Bột nở ra, khí đầy lên làm bụng căng đau, có khi dạ dày bị xoắn. Men còn tạo ra [cồn](/wiki/life/alcohol-and-pets), nên con vật bị thêm ngộ độc cồn.

## Loài nào bị?

Cả chó và mèo.

## Dấu hiệu thường gặp

Bụng căng và đau. Nếu ngộ độc cồn thì có thêm nôn, đi loạng choạng, lờ đờ, khó thở.

## Phòng tránh

Ủ bột trong lò tắt hoặc tủ đóng kín, đừng để trên mặt bếp.
`,
            infobox: {
                'Chất gây hại': 'Men nở: tạo khí và cồn',
                'Loài bị ảnh hưởng': 'Cả chó và mèo',
                'Hay có trong': 'Bột bánh mì, bánh bao, pizza đang ủ',
                'Dấu hiệu hay gặp': 'Bụng căng, đau, đi loạng choạng',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Raw yeast dough and pets',
            summary: 'Raw dough with yeast swells inside a dog or cat and makes alcohol. This is an emergency.',
            body: `Dough left to rise is warm and smells good, so it is easily stolen.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

A stomach is warm, so the yeast keeps working. The dough swells and gas stretches the belly painfully; sometimes the stomach twists. Yeast also makes [alcohol](/wiki/life/alcohol-and-pets), so the animal can get alcohol poisoning as well.

## Who is affected?

Both dogs and cats.

## Common signs

A swollen, painful belly. With alcohol poisoning there may also be vomiting, staggering, low energy and trouble breathing.

## How to avoid it

Let dough rise in a switched-off oven or a closed cupboard, not on the worktop.
`,
            infobox: {
                'What does harm': 'Yeast: makes gas and alcohol',
                'Who is affected': 'Both dogs and cats',
                'Often found in': 'Rising bread, bun or pizza dough',
                'Common signs': 'A swollen, painful belly, staggering',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/cooked-bones-and-pets', 'life/lilies-and-cats', 'life/houseplants'],
    sources: [
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
