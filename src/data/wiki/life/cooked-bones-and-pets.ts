import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'cooked-bones-and-pets',
    text: {
        vi: {
            title: 'Xương nấu chín và chó mèo',
            summary: 'Xương gà, vịt, heo sau bữa ăn có thể vỡ thành mảnh nhọn, làm chó mèo hóc, rách miệng hoặc tắc ruột.',
            body: `Phim hoạt hình hay vẽ chó gặm xương. Ngoài đời, bác sĩ thú y khuyên đừng cho.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Khi bị nhai, xương vỡ thành mảnh nhọn. Mảnh xương có thể làm bị thương miệng, thực quản, dạ dày và ruột. Xương còn có thể mắc ở cổ họng hoặc làm tắc ruột.

## Loài nào bị?

Cả chó và mèo. Chó hay gặp hơn vì thích lục thùng rác. Xương sống cũng không an toàn: ASPCA cảnh báo cả xương sống.

## Dấu hiệu thường gặp

Hoẹ, chảy dãi, nghẹn, nôn, tiêu chảy, bỏ ăn, đau bụng. Có khi vài ngày sau mới thấy.

## Phòng tránh

Gói kín xương thừa và bỏ vào thùng rác có nắp. Dặn khách và em nhỏ đừng cho xương dưới gầm bàn.
`,
            infobox: {
                'Chất gây hại': 'Không phải chất độc: mảnh nhọn và tắc nghẽn',
                'Loài bị ảnh hưởng': 'Cả chó và mèo',
                'Hay có trong': 'Xương gà, vịt, heo, bò thừa sau bữa ăn',
                'Dấu hiệu hay gặp': 'Hoẹ, chảy dãi, nôn, bỏ ăn, đau bụng',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Cooked bones and pets',
            summary: 'Leftover chicken, duck or pork bones can break into sharp pieces that choke a pet, cut its mouth or block its gut.',
            body: `Cartoons love dogs with bones. In real life, vets advise against them.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

When chewed, bones break into sharp pieces that can injure the mouth, gullet, stomach and intestines. A bone can also stick in the throat or block the gut.

## Who is affected?

Both dogs and cats. It happens more often to dogs, who love to search the bin. Raw bones are not safe either: the ASPCA warns about those too.

## Common signs

Gagging, drooling, choking, vomiting, diarrhoea, not eating, belly pain. Sometimes signs appear only days later.

## How to avoid it

Wrap leftover bones and put them in a bin with a lid. Ask guests and small children not to pass bones under the table.
`,
            infobox: {
                'What does harm': 'Not a poison: sharp pieces and blockage',
                'Who is affected': 'Both dogs and cats',
                'Often found in': 'Leftover chicken, duck, pork and beef bones',
                'Common signs': 'Gagging, drooling, vomiting, not eating, belly pain',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/lilies-and-cats', 'life/chocolate-and-pets', 'life/houseplants'],
    sources: [
        { title: 'FDA Center for Veterinary Medicine, Holiday safety for pets', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/take-oh-no-out-your-and-your-pets-holiday-ho-ho-ho', accessed: '2026-12-24' },
        { title: 'FDA, Keep Your Dogs and Cats Safe From Holiday Hazards', url: 'https://www.fda.gov/consumers/consumer-updates/keep-your-dogs-and-cats-safe-holiday-hazards', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
