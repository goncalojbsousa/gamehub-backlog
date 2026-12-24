import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'passkey',
    text: {
        vi: {
            title: 'Passkey',
            summary: 'Passkey là cách đăng nhập không cần mật khẩu: bạn mở khoá bằng vân tay, khuôn mặt hoặc mã PIN của máy.',
            body: `Máy của bạn giữ một chiếc khoá bí mật, còn trang web chỉ giữ phần dùng để kiểm tra. Vân tay hay khuôn mặt không gửi cho trang web. Mỗi passkey chỉ dùng được ở đúng trang đã tạo ra nó, nên trang giả không lừa lấy được. Trên Game9K, đăng nhập bằng passkey: **Sắp ra mắt**.

## Ví dụ

Ở một trang có hỗ trợ, bạn bấm “Đăng nhập bằng passkey”, chạm ngón tay vào cảm biến là vào được, không phải gõ gì.
`,
            infobox: { 'Cách gọi khác': 'khoá đăng nhập, khoá truy cập' },
        },
        en: {
            title: 'Passkey',
            summary: 'A passkey lets you sign in without a password: you unlock it with your fingerprint, your face or your device PIN.',
            body: `Your device keeps a secret key, while the website keeps only the part needed to check it. Your fingerprint or face is not sent to the website. Each passkey works only on the site it was made for, so a fake site cannot trick you out of it. On Game9K, signing in with a passkey is **coming soon**.

## Example

On a site that supports it, you press “Sign in with a passkey”, touch the sensor and you are in, with nothing to type.
`,
        },
    },
    related: ['glossary/password', 'glossary/two-step-verification', 'glossary/phishing'],
    sources: [
        { title: 'NCSC: Passkeys, what you need to know', url: 'https://www.ncsc.gov.uk/passkeys', accessed: '2026-12-24' },
        { title: 'FIDO Alliance: Passkeys', url: 'https://fidoalliance.org/passkeys/', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
