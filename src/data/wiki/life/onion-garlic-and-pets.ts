import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'onion-garlic-and-pets',
    text: {
        vi: {
            title: 'Hành, tỏi, hẹ với chó mèo',
            summary: 'Hành, tỏi, hẹ có thể làm hỏng hồng cầu của chó mèo và gây thiếu máu. Mèo nhạy hơn chó.',
            body: `Hành, tỏi và hẹ cùng thuộc chi Allium. Chúng có trong rất nhiều món ăn Việt Nam.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Các cây chi Allium làm rát đường tiêu hoá và làm hỏng [hồng cầu](/wiki/life/red-blood-cell), tế bào chở oxygen. Mất nhiều hồng cầu thì con vật bị thiếu máu.

## Loài nào bị?

Cả chó và mèo. Mèo nhạy hơn.

## Dấu hiệu thường gặp

Rối loạn tiêu hoá, như nôn hoặc tiêu chảy. Các nguồn chúng tôi đọc nhấn mạnh hậu quả là thiếu máu, và không kể rõ từng dấu hiệu.

## Phòng tránh

Đừng trộn nước phở, nước kho hay đồ ăn thừa có hành tỏi vào bát của thú nuôi. Đọc cả nhãn đồ ăn chế biến sẵn, vì có thể có bột hành hoặc bột tỏi.
`,
            infobox: {
                'Chất gây hại': 'Các chất trong cây chi Allium',
                'Loài bị ảnh hưởng': 'Cả hai; mèo nhạy hơn',
                'Hay có trong': 'Nước dùng, món xào, bột hành, bột tỏi',
                'Dấu hiệu hay gặp': 'Rối loạn tiêu hoá, thiếu máu',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Onion, garlic, chives and pets',
            summary: 'Onion, garlic and chives can damage the red blood cells of dogs and cats and cause anaemia. Cats are more sensitive.',
            body: `Onion, garlic and chives all belong to the plant group Allium. They are in a great many everyday dishes.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

Allium plants irritate the gut and damage [red blood cells](/wiki/life/red-blood-cell), the cells that carry oxygen. An animal that loses many of them becomes anaemic.

## Who is affected?

Both dogs and cats. Cats are more sensitive.

## Common signs

An upset stomach, such as vomiting or diarrhoea. The sources we read stress the result, anaemia, and do not list every sign.

## How to avoid it

Do not mix broth, gravy or leftovers with onion or garlic into a pet’s bowl. Read the labels of prepared food too: it may contain onion or garlic powder.
`,
            infobox: {
                'What does harm': 'Substances in Allium plants',
                'Who is affected': 'Both; cats are more sensitive',
                'Often found in': 'Broths, stir-fries, onion and garlic powder',
                'Common signs': 'Upset stomach, anaemia',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/xylitol-and-pets', 'life/alcohol-and-pets', 'life/red-blood-cell'],
    sources: [
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'FDA Center for Veterinary Medicine, Potentially Dangerous Items for Your Pet', url: 'https://www.fda.gov/animal-veterinary/animal-health-literacy/potentially-dangerous-items-your-pet', accessed: '2026-12-24' },
        { title: 'Cornell Feline Health Center, Poisons', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/poisons', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Holiday hazards for dogs', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/holiday-hazards-dogs', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
