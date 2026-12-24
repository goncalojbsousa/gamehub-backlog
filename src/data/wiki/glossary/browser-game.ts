import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'browser-game',
    text: {
        vi: {
            title: 'Game trên trình duyệt',
            summary: 'Game trên trình duyệt là game chạy ngay trong trang web, không cần tải về hay cài đặt.',
            body: `Trình duyệt là ứng dụng bạn dùng để xem trang web. Những game này viết bằng công nghệ web, thường gọi là HTML5, nên chơi được trên cả điện thoại lẫn máy tính. Lần mở đầu có thể hơi lâu vì máy phải tải hình và âm thanh.

## Ví dụ

Bạn mở Game9K trong trình duyệt, chạm vào Ghép số 2048 là chơi luôn, không phải cài gì.
`,
            infobox: { 'Cách gọi khác': 'game HTML5, game web' },
        },
        en: {
            title: 'Browser game',
            summary: 'A browser game runs right inside a web page, with nothing to download or install.',
            body: `A browser is the app you use to look at websites. These games are made with web technology, often called HTML5, so they work on phones and computers alike. The first start may be a little slower while the pictures and sounds load.

## Example

You open Game9K in your browser, tap 2048 Number Merge and start playing, with no installation.
`,
            infobox: { 'Also called': 'HTML5 game, web game' },
        },
    },
    gameIds: ['g9k-2048'],
    related: ['glossary/fullscreen', 'glossary/saved-progress', 'glossary/latency'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
