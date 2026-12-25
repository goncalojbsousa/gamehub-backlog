import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'latency',
    text: {
        vi: {
            title: 'Độ trễ',
            summary: 'Độ trễ là khoảng thời gian từ lúc bạn bấm tới lúc màn hình hoặc máy chủ phản hồi.',
            body: `Độ trễ thường đo bằng mili giây; một giây có 1.000 mili giây. Trong game chơi qua mạng, dữ liệu phải đi tới máy khác rồi quay về nên mất thêm thời gian. Đứng gần bộ phát Wi-Fi và tắt bớt các tab đang tải nặng thường giúp ích.

## Ví dụ

Bạn bấm nhảy nhưng nhân vật nhảy chậm mất một nhịp. Đó là lúc độ trễ cao, người chơi hay gọi là “lag”.
`,
            infobox: { 'Cách gọi khác': 'lag' },
        },
        en: {
            title: 'Latency',
            summary: 'Latency is the time between your tap and the moment the screen or a server responds.',
            body: `It is usually measured in milliseconds, and there are 1,000 of them in a second. In online games data has to travel to another machine and back, which takes extra time. Standing closer to the Wi-Fi router and closing tabs that are loading a lot often helps.

## Example

You press jump, but the character jumps a beat late. That is high latency, which players often call “lag”.
`,
            infobox: { 'Also called': 'lag, network latency' },
        },
    },
    related: ['glossary/browser-game'],
    sources: [
        { title: 'MDN Web Docs: Web performance', url: 'https://developer.mozilla.org/en-US/docs/Web/Performance', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
