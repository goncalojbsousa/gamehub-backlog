import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'life',
    slug: 'xylitol-and-pets',
    text: {
        vi: {
            title: 'Xylitol và chó mèo',
            summary: 'Xylitol là chất tạo ngọt trong kẹo không đường và kem đánh răng. Chất này làm chó tụt đường huyết rất nhanh.',
            body: `Xylitol an toàn với người và có trong nhiều món "không đường". Với chó thì hoàn toàn khác.

> **Nghi ăn phải: gọi bác sĩ thú y ngay.**

## Vì sao nguy hiểm?

Khi chó ăn xylitol, cơ thể chó tiết ra rất nhiều insulin. Đường trong máu tụt nhanh, có khi trong vòng chưa tới một giờ. Gan cũng có thể bị tổn thương.

## Loài nào bị?

Rất nguy hiểm cho chó. Với mèo, các nguồn nói khác nhau: FDA cho rằng có vẻ ít nguy hiểm hơn, còn Đại học Cornell vẫn xếp xylitol vào nhóm có thể làm mèo bệnh nặng. Vì vậy hãy để xa cả hai.

## Dấu hiệu thường gặp

Nôn, lờ đờ, yếu, đi loạng choạng, ngã quỵ, co giật.

## Phòng tránh

Đọc nhãn mọi món ghi "không đường", tìm chữ "xylitol". Không dùng kem đánh răng của người cho thú nuôi. Mang theo vỏ gói khi tới bác sĩ.
`,
            infobox: {
                'Chất gây hại': 'Xylitol, còn gọi là đường bạch dương',
                'Loài bị ảnh hưởng': 'Rất nguy hiểm cho chó; mèo cũng nên tránh',
                'Hay có trong': 'Kẹo cao su, kẹo không đường, kem đánh răng, bơ đậu phộng',
                'Dấu hiệu hay gặp': 'Nôn, yếu, đi loạng choạng, co giật',
                'Nghi ăn phải': 'Gọi bác sĩ thú y ngay',
            },
        },
        en: {
            title: 'Xylitol and pets',
            summary: 'Xylitol is a sweetener in sugar-free sweets and toothpaste. It makes a dog’s blood sugar drop very fast.',
            body: `Xylitol is safe for people and is found in many "sugar-free" products. For dogs it is a different story.

> **If you think your pet has eaten it, call a vet right away.**

## Why is it dangerous?

When a dog eats xylitol, its body releases a lot of insulin. Blood sugar falls quickly, sometimes in less than an hour. The liver can be damaged too.

## Who is affected?

Very dangerous for dogs. For cats, sources differ: the FDA says it does not seem as dangerous, while Cornell University still lists it among things that can make a cat very ill. So keep it away from both.

## Common signs

Vomiting, tiredness, weakness, staggering, collapse, seizures.

## How to avoid it

Read the label of anything "sugar-free" and look for the word "xylitol". Never use human toothpaste on a pet. Take the packet with you to the vet.
`,
            infobox: {
                'What does harm': 'Xylitol, also called birch sugar',
                'Who is affected': 'Very dangerous for dogs; keep from cats too',
                'Often found in': 'Chewing gum, sugar-free sweets, toothpaste, peanut butter',
                'Common signs': 'Vomiting, weakness, staggering, seizures',
                'If you suspect it': 'Call a vet right away',
            },
        },
    },
    related: ['life/pets-at-home', 'life/alcohol-and-pets', 'life/coffee-tea-and-pets', 'life/houseplants'],
    sources: [
        { title: 'FDA, Paws Off Xylitol; It’s Dangerous for Dogs', url: 'https://www.fda.gov/consumers/consumer-updates/paws-xylitol-its-dangerous-dogs', accessed: '2026-12-24' },
        { title: 'Cornell Riney Canine Health Center, Xylitol toxicities', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/riney-canine-health-center/canine-health-topics/xylitol-toxicities', accessed: '2026-12-24' },
        { title: 'ASPCA Poison Control, People Foods to Avoid Feeding Your Pets', url: 'https://www.aspca.org/pet-care/aspca-poison-control/people-foods-avoid-feeding-your-pets', accessed: '2026-12-24' },
        { title: 'Cornell Feline Health Center, Poisons', url: 'https://www.vet.cornell.edu/departments-centers-and-institutes/cornell-feline-health-center/health-information/feline-health-topics/poisons', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
