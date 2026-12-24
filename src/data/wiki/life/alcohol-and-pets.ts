import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'alcohol-and-pets',
    text: {
        vi: {
            title: 'Rượu, bia và chó mèo',
            summary: 'Rượu, bia và món ăn có cồn nguy hiểm cho cả chó và mèo. Cồn ngấm vào cơ thể rất nhanh.',
            body: `Có người thấy cho chó mèo nếm bia là vui. Với con vật thì đây là chuyện nguy hiểm thật.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Cồn được hấp thu rất nhanh. Nó làm chậm hoạt động của não và làm thay đổi độ pH của máu.

## Loài nào bị?

Cả chó và mèo.

## Dấu hiệu thường gặp

Nôn, tiêu chảy, đi loạng choạng, lờ đờ, khó thở, run, hôn mê.

## Phòng tránh

Dọn ly, lon ngay sau bữa tiệc. Để ý cả món có cồn như cơm rượu hay bánh ngâm rượu.
`,
            infobox: {
                'Chất gây hại': 'Cồn (ethanol)',
                'Loài bị ảnh hưởng': 'Cả chó và mèo',
                'Hay có trong': 'Rượu, bia, cơm rượu, bánh ngâm rượu',
                'Dấu hiệu hay gặp': 'Nôn, đi loạng choạng, khó thở, run',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Alcohol and pets',
            summary: 'Alcoholic drinks and foods made with alcohol are dangerous for both dogs and cats. Alcohol gets into the body very quickly.',
            body: `Some people think it is funny to let a pet taste beer. For the animal it is a real danger.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

Alcohol is absorbed very quickly. It slows the brain and changes the pH of the blood.

## Who is affected?

Both dogs and cats.

## Common signs

Vomiting, diarrhoea, staggering, low energy, trouble breathing, tremors, coma.

## How to avoid it

Clear away glasses and cans right after a party. Watch out for foods with alcohol too, such as fermented rice or liqueur cakes.
`,
            infobox: {
                'What does harm': 'Alcohol (ethanol)',
                'Who is affected': 'Both dogs and cats',
                'Often found in': 'Beer, wine, spirits, fermented rice, liqueur cakes',
                'Common signs': 'Vomiting, staggering, trouble breathing, tremors',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/coffee-tea-and-pets', 'life/macadamia-nuts-and-dogs', 'life/houseplants'],
    sources: [
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
