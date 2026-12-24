import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'report-content',
    text: {
        vi: {
            title: 'Báo cáo nội dung',
            summary: 'Báo cáo nội dung là báo cho người quản lý trang biết có điều gì không ổn, để họ xem lại.',
            body: `Hãy báo khi thấy lời lẽ xúc phạm, nội dung không hợp với trẻ em hoặc thông tin cá nhân của ai đó. Trên Game9K, bạn có thể báo cáo một đánh giá, và báo một game không phù hợp ở trang Dành cho phụ huynh. Báo cáo không phải là mách lẻo: bạn đang giúp những người chơi sau.

## Ví dụ

Bạn đọc một đánh giá có lời chửi mắng. Thay vì cãi lại, bạn bấm nút báo cáo và ghi ngắn gọn lý do.
`,
            infobox: { 'Cách gọi khác': 'báo cáo vi phạm' },
        },
        en: {
            title: 'Report content',
            summary: 'Reporting content means telling the people who run a site that something is wrong, so they can take a look.',
            body: `Report insults, things that are not suitable for children or someone’s personal information. On Game9K, you can report a review, and you can report an unsuitable game from the For parents page. Reporting is not telling tales: you are helping the players who come after you.

## Example

You read a review full of insults. Instead of arguing back, you press the report button and write a short reason.
`,
        },
    },
    related: ['glossary/age-rating', 'glossary/privacy', 'glossary/phishing'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
