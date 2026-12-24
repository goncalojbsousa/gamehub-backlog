import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'macadamia-nuts-and-dogs',
    text: {
        vi: {
            title: 'Hạt mắc ca và chó',
            summary: 'Hạt mắc ca có thể làm chó yếu, run, đi loạng choạng và nóng người. Đây là món phải để xa chó.',
            body: `Mắc ca hay có trong đĩa hạt ngày Tết. Người ăn thì bổ, chó ăn thì không.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Các nguồn chúng tôi đọc chỉ ghi lại tác hại, không nêu tên chất gây độc. Mắc ca cũng nhiều chất béo, dễ làm chó đau bụng.

## Loài nào bị?

Dấu hiệu ngộ độc được mô tả ở chó. FDA khuyên để hạt mắc ca xa thú nuôi nói chung, nên mèo cũng không nên ăn.

## Dấu hiệu thường gặp

Yếu, đi loạng choạng, ủ rũ, nôn, run, nóng người. Dấu hiệu thường xuất hiện trong ngày.

## Phòng tránh

Đậy hộp hạt và dọn vỏ rơi. Bánh có cả mắc ca lẫn sô-cô-la thì càng nguy hiểm.
`,
            infobox: {
                'Chất gây hại': 'Chưa thấy nguồn nêu rõ',
                'Loài bị ảnh hưởng': 'Chó',
                'Hay có trong': 'Hạt rang, bánh quy, sô-cô-la nhân hạt',
                'Dấu hiệu hay gặp': 'Yếu, run, đi loạng choạng, nóng người',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Macadamia nuts and dogs',
            summary: 'Macadamia nuts can make a dog weak, shaky, unsteady and too hot. Keep them well away from dogs.',
            body: `Macadamias often sit in the nut bowl at Lunar New Year. They are fine for people, but not for dogs.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

The sources we read describe the harm but do not name the substance behind it. Macadamias are also very fatty and can upset a dog’s stomach.

## Who is affected?

The signs of poisoning are described in dogs. The FDA advises keeping macadamias away from pets in general, so cats should not have them either.

## Common signs

Weakness, staggering, low spirits, vomiting, tremors, overheating. Signs usually appear the same day.

## How to avoid it

Close the nut box and sweep up what falls. A biscuit with both macadamia and chocolate is even more dangerous.
`,
            infobox: {
                'What does harm': 'Not named in our sources',
                'Who is affected': 'Dogs',
                'Often found in': 'Roasted nuts, biscuits, filled chocolates',
                'Common signs': 'Weakness, tremors, staggering, overheating',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/raw-dough-and-pets', 'life/cooked-bones-and-pets', 'life/houseplants'],
    sources: [
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
