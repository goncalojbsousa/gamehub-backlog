import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'grapes-and-pets',
    text: {
        vi: {
            title: 'Nho và nho khô với chó mèo',
            summary: 'Nho và nho khô có thể làm hại thận của chó. Mèo cũng không nên ăn. Các nhà khoa học còn đang tìm hiểu chất gây độc.',
            body: `Một quả nho trông vô hại, nhưng đây là một trong những món phải để xa chó nhất.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Chất gây độc chưa được xác định chắc chắn. Các chuyên gia nghi là tartaric acid, chất chó không xử lý được. Nó có thể làm hỏng thận.

## Loài nào bị?

Rõ nhất là chó. Trung tâm sức khoẻ mèo của Đại học Cornell cũng xếp nho và nho khô vào nhóm có thể làm mèo bệnh nặng.

## Dấu hiệu thường gặp

Các nguồn chúng tôi đọc nói tới hậu quả là hại thận hoặc suy thận, không kể rõ dấu hiệu sớm. Vì vậy đừng chờ thấy dấu hiệu rồi mới gọi bác sĩ.

## Phòng tránh

Xem kỹ bánh mì, bánh ngọt và hạt trộn, vì hay có nho khô lẫn bên trong.
`,
            infobox: {
                'Chất gây hại': 'Có thể là tartaric acid, chưa chắc chắn',
                'Loài bị ảnh hưởng': 'Rõ nhất ở chó; mèo cũng nên tránh',
                'Hay có trong': 'Nho tươi, nho khô, bánh có nho',
                'Dấu hiệu hay gặp': 'Hại thận',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Grapes, raisins and pets',
            summary: 'Grapes and raisins can harm a dog’s kidneys, and cats should not have them either. Scientists are still studying what makes them toxic.',
            body: `A grape looks harmless, but it is one of the foods to keep furthest from a dog.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

The harmful substance is not known for certain. Experts suspect tartaric acid, which dogs cannot process. It can damage the kidneys.

## Who is affected?

Clearest in dogs. The Cornell Feline Health Center also lists grapes and raisins among foods that can make a cat very ill.

## Common signs

The sources we read describe the result, kidney damage or failure, but not the early signs. So do not wait for signs before you call a vet.

## How to avoid it

Check bread, cakes and trail mix, which often hide raisins.
`,
            infobox: {
                'What does harm': 'Possibly tartaric acid; not certain',
                'Who is affected': 'Clearest in dogs; keep from cats too',
                'Often found in': 'Fresh grapes, raisins, fruit cakes',
                'Common signs': 'Kidney damage',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/onion-garlic-and-pets', 'life/xylitol-and-pets', 'life/houseplants'],
    sources: [
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'Cornell Feline Health Center, Poisons', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/poisons', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
