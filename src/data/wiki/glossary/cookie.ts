import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'cookie',
    text: {
        vi: {
            title: 'Cookie',
            summary: 'Cookie là một mẩu dữ liệu nhỏ mà trang web lưu trong trình duyệt để nhớ bạn ở lần sau.',
            body: `Nhờ cookie, trang nhớ rằng bạn đã đăng nhập hoặc đã chọn tiếng Việt. Một số cookie khác dùng để theo dõi bạn qua nhiều trang, vì vậy các trang thường hỏi ý kiến trước. Bạn có thể xem và xoá cookie trong phần cài đặt của trình duyệt.

## Ví dụ

Bạn chọn tiếng Anh trên một trang web. Hôm sau quay lại, trang vẫn hiện tiếng Anh vì đã nhớ bằng cookie.
`,
        },
        en: {
            title: 'Cookie',
            summary: 'A cookie is a small piece of data a website keeps in your browser so it can remember you next time.',
            body: `Cookies let a site remember that you are signed in or that you chose English. Some other cookies are used to follow you across many sites, which is why websites often ask first. You can see and delete cookies in your browser settings.

## Example

You choose English on a website. When you come back the next day it is still in English, because a cookie remembered it.
`,
            infobox: { 'Also called': 'browser cookie, web cookie' },
        },
    },
    related: ['glossary/privacy', 'glossary/saved-progress', 'glossary/sign-out'],
    sources: [
        { title: 'MDN Web Docs: Cookie', url: 'https://developer.mozilla.org/en-US/docs/Glossary/cookie', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
