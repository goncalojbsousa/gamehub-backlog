import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'password',
    text: {
        vi: {
            title: 'Mật khẩu',
            summary: 'Mật khẩu là chuỗi ký tự bí mật dùng để chứng minh tài khoản là của bạn.',
            body: `Mật khẩu tốt thì dài, khó đoán và mỗi nơi dùng một cái khác nhau. Ứng dụng quản lý mật khẩu có thể tạo và nhớ giúp bạn. Đừng đưa mật khẩu cho bạn bè; trẻ em thì nên để ba mẹ biết. Game9K không có mật khẩu riêng: bạn đăng nhập bằng tài khoản có sẵn như Google, nên hãy giữ kỹ tài khoản đó.

## Ví dụ

“123456” bị đoán ra ngay. Một câu dài ghép từ nhiều từ không liên quan, như “dưa-mây-xeđạp-tím-9”, khó đoán hơn nhiều. Đừng dùng lại đúng câu mẫu này nhé.
`,
        },
        en: {
            title: 'Password',
            summary: 'A password is a secret string of characters that proves an account is yours.',
            body: `A good one is long, hard to guess and different for every site. A password manager can create and remember them for you. Do not share passwords with friends; children should let a parent know theirs. Game9K has no password of its own: you sign in with an account you already have, such as Google, so look after that account well.

## Example

“123456” is guessed at once. A long string of unrelated words, like “melon-cloud-bicycle-purple-9”, is much harder. Just do not reuse this exact example.
`,
        },
    },
    related: ['glossary/two-step-verification', 'glossary/passkey', 'glossary/phishing'],
    sources: [
        { title: 'CISA: Secure Yourself & Your Family', url: 'https://www.cisa.gov/secure-our-world/secure-yourself-your-family', accessed: '2026-12-24' },
    ],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
