import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'reflex',
    text: {
        vi: {
            title: 'Phản xạ',
            summary: 'Phản xạ là phản ứng nhanh và tự động của cơ thể, xảy ra mà bạn không cần nghĩ trước.',
            body: `Với nhiều phản xạ, tín hiệu chỉ đi từ da tới tuỷ sống rồi quay lại cơ, không phải chờ não quyết định. Nhờ vậy cơ thể tránh được nguy hiểm sớm hơn. Trong game, người ta hay nói “phản xạ nhanh” để chỉ việc nhìn và bấm nhanh; việc đó thật ra có não tham gia và luyện được.

## Ví dụ

Tay chạm vào cốc nóng liền rụt lại, thường là trước cả khi bạn kịp thấy đau.
`,
            infobox: { 'Cách gọi khác': 'phản xạ thần kinh' },
        },
        en: {
            title: 'Reflex',
            summary: 'A reflex is a fast, automatic reaction of the body that happens without you having to think first.',
            body: `In many reflexes the signal only travels from the skin to the spinal cord and back to a muscle, without waiting for the brain to decide. That gets you out of danger sooner. Gamers say “fast reflexes” when they mean seeing and tapping quickly; that actually involves the brain and gets better with practice.

## Example

Your hand touches a hot cup and pulls back, usually before you even feel the pain.
`,
            infobox: { 'Also called': 'reflex action' },
        },
    },
    gameIds: ['g9k-nerve-path'],
    related: ['life/neuron', 'glossary/neuron', 'glossary/action-game'],
    newsSlugs: ['nerve-path-guide'],
    sources: [
        { title: 'NCBI Bookshelf NBK544292', url: 'https://www.ncbi.nlm.nih.gov/books/NBK544292/', accessed: '2026-12-24' },
    ],
    commonTitle: ['vi', 'en'],
    updated: '2026-12-24',
} satisfies WikiPage;
