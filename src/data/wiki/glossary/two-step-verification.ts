import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'two-step-verification',
    text: {
        vi: {
            title: 'Xác minh hai bước',
            summary: 'Xác minh hai bước là khi đăng nhập, ngoài mật khẩu bạn phải xác nhận thêm một lần nữa.',
            body: `Bước thứ hai có thể là một mã ngắn, một thông báo trên điện thoại hoặc một chiếc khoá bảo mật. Nhờ vậy, người biết mật khẩu của bạn vẫn chưa vào được. Không đọc mã này cho bất kỳ ai, kể cả người tự nhận là nhân viên hỗ trợ.

## Ví dụ

Ba bật xác minh hai bước cho tài khoản Google. Khi có máy lạ đăng nhập, điện thoại của ba hỏi: “Có phải bạn không?”
`,
            infobox: { 'Cách gọi khác': 'xác thực hai yếu tố, xác thực hai bước, 2FA' },
        },
        en: {
            title: 'Two-step verification',
            summary: 'Two-step verification asks you to confirm once more, on top of your password, when you sign in.',
            body: `The second step may be a short code, a notice on your phone or a security key. That way, someone who knows your password still cannot get in. Never read the code out to anyone, even a person who says they are from support.

## Example

Dad turns on two-step verification for his Google account. When a new device tries to sign in, his phone asks: “Is this you?”
`,
            infobox: { 'Also called': 'two-factor authentication, 2FA' },
        },
    },
    related: ['glossary/password', 'glossary/passkey', 'glossary/phishing'],
    sources: [
        { title: 'CISA: Secure Yourself & Your Family', url: 'https://www.cisa.gov/secure-our-world/secure-yourself-your-family', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
