import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'eye-rest',
    text: {
        vi: {
            title: 'Nghỉ mắt',
            summary: 'Nghỉ mắt là rời mắt khỏi màn hình một lát và nhìn ra xa, để mắt đỡ mỏi và đỡ khô.',
            body: `Khi nhìn màn hình, ta chớp mắt ít hơn nên mắt dễ khô. Một cách dễ nhớ là quy tắc 20-20-20: cứ 20 phút, nhìn một vật cách khoảng 6 mét (20 feet) trong 20 giây. Nếu mắt mờ hoặc đau nhiều ngày, hãy nói với ba mẹ để đi khám.

## Ví dụ

Hết một lượt chơi, bạn đứng dậy, nhìn cái cây ngoài cửa sổ và đếm chậm tới 20.
`,
            infobox: { 'Cách gọi khác': 'cho mắt nghỉ, quy tắc 20-20-20' },
        },
        en: {
            title: 'Eye rest',
            summary: 'Resting your eyes means looking away from the screen and into the distance so they feel less tired and dry.',
            body: `We blink less when we look at a screen, so our eyes dry out more easily. The 20-20-20 rule is easy to remember: every 20 minutes, look at something about 6 metres (20 feet) away for 20 seconds. If your eyes are blurry or sore for days, tell a parent so you can see a doctor.

## Example

When a round ends, you stand up, look at the tree outside the window and slowly count to 20.
`,
            infobox: { 'Also called': '20-20-20 rule' },
        },
    },
    related: ['glossary/screen-time-limit', 'glossary/day-streak', 'glossary/play-round'],
    sources: [
        { title: 'American Academy of Ophthalmology: Screen Time and Kids’ Eye Health', url: 'https://www.aao.org/eyenet/article/kids-screens-eye-health-expert-advice', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
