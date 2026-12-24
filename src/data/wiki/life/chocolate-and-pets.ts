import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'chocolate-and-pets',
    text: {
        vi: {
            title: 'Sô-cô-la và chó mèo',
            summary: 'Sô-cô-la nguy hiểm cho cả chó và mèo vì có theobromine và caffeine, làm tim đập bất thường và gây co giật.',
            body: `Sô-cô-la ngon với người, nhưng cơ thể chó mèo không xử lý được như chúng ta.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Hạt ca cao chứa theobromine và caffeine, cùng thuộc nhóm methylxanthine. Hai chất này kích thích tim và thần kinh của chó mèo. Sô-cô-la càng đen thì càng nhiều; bột ca cao và sô-cô-la làm bánh có nhiều nhất.

## Loài nào bị?

Cả chó và mèo.

## Dấu hiệu thường gặp

Nôn, tiêu chảy, thở gấp, khát và đi tiểu nhiều, bồn chồn, run, tim đập bất thường, co giật.

## Phòng tránh

Cất kẹo và bánh trong tủ kín, nhất là dịp Tết hay Giáng Sinh, khi nhà có nhiều hộp quà để trên bàn thấp.
`,
            infobox: {
                'Chất gây hại': 'Theobromine và caffeine (nhóm methylxanthine)',
                'Loài bị ảnh hưởng': 'Cả chó và mèo',
                'Hay có trong': 'Kẹo, bánh, bột ca cao, kem',
                'Dấu hiệu hay gặp': 'Nôn, thở gấp, bồn chồn, run',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Chocolate and pets',
            summary: 'Chocolate is dangerous for both dogs and cats: its theobromine and caffeine can upset the heartbeat and cause seizures.',
            body: `People love chocolate, but the bodies of dogs and cats cannot deal with it the way ours do.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

Cocoa beans contain theobromine and caffeine, both from a group called methylxanthines. They overstimulate the heart and nerves of dogs and cats. The darker the chocolate, the more it holds; cocoa powder and baking chocolate have the most.

## Who is affected?

Both dogs and cats.

## Common signs

Vomiting, diarrhoea, panting, a lot of drinking and urinating, restlessness, tremors, an abnormal heartbeat, seizures.

## How to avoid it

Keep sweets and cakes in a closed cupboard, above all at Lunar New Year and Christmas, when gift boxes sit on low tables.
`,
            infobox: {
                'What does harm': 'Theobromine and caffeine (methylxanthines)',
                'Who is affected': 'Both dogs and cats',
                'Often found in': 'Sweets, cakes, cocoa powder, ice cream',
                'Common signs': 'Vomiting, panting, restlessness, tremors',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/grapes-and-pets', 'life/onion-garlic-and-pets', 'life/houseplants'],
    sources: [
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'Cornell Feline Health Center, Poisons', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/poisons', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
