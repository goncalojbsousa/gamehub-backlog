import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'coffee-tea-and-pets',
    text: {
        vi: {
            title: 'Cà phê, trà và chó mèo',
            summary: 'Cà phê, trà và nước tăng lực có caffeine, làm tim chó mèo đập bất thường. Hại giống như sô-cô-la.',
            body: `Một ly cà phê sáng giúp người tỉnh táo. Với chó mèo, cùng chất đó lại kích thích quá mức.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Caffeine cùng nhóm với theobromine trong [sô-cô-la](/wiki/life/chocolate-and-pets), nên gây hại theo cách giống nhau. Càng nhiều caffeine thì nguy cơ càng lớn.

## Loài nào bị?

Cả chó và mèo.

## Dấu hiệu thường gặp

Nôn, tiêu chảy, thở gấp, khát nhiều, bồn chồn, run, tim đập bất thường, co giật.

## Phòng tránh

Đậy thùng rác có bã cà phê và túi trà. Đừng để ly cà phê uống dở trên bàn thấp.
`,
            infobox: {
                'Chất gây hại': 'Caffeine (nhóm methylxanthine)',
                'Loài bị ảnh hưởng': 'Cả chó và mèo',
                'Hay có trong': 'Cà phê, bã cà phê, trà, nước ngọt có caffeine, nước tăng lực',
                'Dấu hiệu hay gặp': 'Nôn, thở gấp, bồn chồn, run',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Coffee, tea and pets',
            summary: 'Coffee, tea and energy drinks contain caffeine, which can upset the heartbeat of dogs and cats, much like chocolate.',
            body: `A morning coffee wakes people up. In dogs and cats the same substance is far too strong.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

Caffeine belongs to the same group as the theobromine in [chocolate](/wiki/life/chocolate-and-pets), so it does harm in a similar way. The more caffeine, the greater the risk.

## Who is affected?

Both dogs and cats.

## Common signs

Vomiting, diarrhoea, panting, great thirst, restlessness, tremors, an abnormal heartbeat, seizures.

## How to avoid it

Cover bins with coffee grounds and tea bags. Do not leave a half-finished cup on a low table.
`,
            infobox: {
                'What does harm': 'Caffeine (a methylxanthine)',
                'Who is affected': 'Both dogs and cats',
                'Often found in': 'Coffee, coffee grounds, tea, some soft drinks, energy drinks',
                'Common signs': 'Vomiting, panting, restlessness, tremors',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/macadamia-nuts-and-dogs', 'life/raw-dough-and-pets', 'life/houseplants'],
    sources: [
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
