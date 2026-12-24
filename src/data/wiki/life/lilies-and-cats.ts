import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'lilies-and-cats',
    text: {
        vi: {
            title: 'Hoa loa kèn và mèo',
            summary: 'Hoa loa kèn, hoa ly và hoa hiên làm mèo suy thận. Lá, hoa, phấn và cả nước cắm hoa đều nguy hiểm.',
            body: `Bó hoa ly thơm trên bàn là món quà đẹp, trừ khi nhà bạn có mèo.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Các nhà khoa học chưa tìm ra chất gây độc, nhưng biết nó làm hỏng thận của mèo. **Mọi phần của cây đều độc:** thân, lá, hoa, phấn, cả nước trong bình. Mèo chỉ cần liếm phấn hoa dính trên lông cũng có thể bị.

## Loài nào bị?

Mèo. Với chó, các nguồn nói khác nhau: ASPCA ghi không độc, FDA ghi có thể đau bụng nhẹ, còn trang về chó của Đại học Cornell xếp hoa loa kèn vào nhóm rất độc. Vì vậy hãy để xa cả chó.

## Dấu hiệu thường gặp

Lờ đờ, chảy dãi, nôn, bỏ ăn. Sau đó mèo khát, đi tiểu nhiều rồi suy thận. Được chữa càng sớm thì cơ hội khỏi càng cao.

## Phòng tránh

Nhà có mèo thì đừng cắm hoa loa kèn, hoa ly hay trồng hoa hiên. Khi tới bác sĩ, mang theo cành hoa hoặc ảnh chụp.
`,
            infobox: {
                'Chất gây hại': 'Chưa xác định được',
                'Loài bị ảnh hưởng': 'Mèo: cực kỳ nguy hiểm',
                'Hay có trong': 'Hoa loa kèn, hoa ly (chi Lilium), hoa hiên (chi Hemerocallis)',
                'Dấu hiệu hay gặp': 'Lờ đờ, chảy dãi, nôn, bỏ ăn',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Lilies and cats',
            summary: 'True lilies and daylilies cause kidney failure in cats. The leaves, flowers, pollen and even the vase water are dangerous.',
            body: `A scented bunch of lilies is a lovely gift, unless you live with a cat.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

Scientists have not found the toxic substance, but they know it destroys a cat’s kidneys. **Every part of the plant is toxic:** stem, leaves, flowers, pollen, even the water in the vase. Licking pollen off its fur can be enough to harm a cat.

## Who is affected?

Cats. For dogs, sources differ: the ASPCA lists lilies as non-toxic, the FDA says they may cause a mild upset stomach, and Cornell’s page for dogs lists them as highly toxic. So keep them away from dogs too.

## Common signs

Low energy, drooling, vomiting, not eating. Later the cat is thirsty and urinates a lot, then the kidneys fail. The sooner it is treated, the better its chances.

## How to avoid it

If you have a cat, do not bring lilies home or plant daylilies. Take the stem or a photo with you to the vet.
`,
            infobox: {
                'What does harm': 'Not yet identified',
                'Who is affected': 'Cats: extremely dangerous',
                'Often found in': 'True lilies (Lilium) and daylilies (Hemerocallis)',
                'Common signs': 'Low energy, drooling, vomiting, not eating',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/chocolate-and-pets', 'life/grapes-and-pets', 'life/houseplants'],
    sources: [
        { title: 'FDA Center for Veterinary Medicine, Lovely Lilies and Curious Cats', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/lovely-lilies-and-curious-cats-dangerous-combination', accessed: '2026-12-24' },
        { title: 'ASPCA Poison Control, Lily', url: 'https://www.aspca.org/pet-care/aspca-poison-control/toxic-and-non-toxic-plants/lily', accessed: '2026-12-24' },
        { title: 'Cornell Feline Health Center, Poisons', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/poisons', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
