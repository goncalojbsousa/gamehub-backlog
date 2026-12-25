import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'passkey',
    text: {
        vi: {
            title: 'Passkey',
            summary: 'Passkey là cách đăng nhập không cần mật khẩu: bạn mở khoá bằng vân tay, khuôn mặt hoặc mã PIN của máy.',
            body: `Máy của bạn giữ một chiếc khoá bí mật, còn trang web chỉ giữ phần dùng để kiểm tra. Vân tay hay khuôn mặt không gửi cho trang web. Mỗi passkey chỉ dùng được ở đúng trang đã tạo ra nó, nên trang giả không lừa lấy được.

Trên Game9K, người từ 18 tuổi đã đăng nhập và khai năm sinh thêm được passkey: mở **Cài đặt**, tới phần **Passkey**, bấm **Thêm passkey cho máy này**. Một số máy hoặc trình duyệt chưa dùng được; khi đó bạn vẫn đăng nhập bằng cách cũ, như Google.

## Ví dụ

Mẹ đã thêm passkey trên máy của mình. Lần sau ở trang đăng nhập, mẹ bấm “Đăng nhập bằng passkey”, mở khoá máy là vào được, không phải gõ gì.
`,
            infobox: { 'Cách gọi khác': 'khoá đăng nhập, khoá truy cập' },
        },
        en: {
            title: 'Passkey',
            summary: 'A passkey lets you sign in without a password: you unlock it with your fingerprint, your face or your device PIN.',
            body: `Your device keeps a secret key, while the website keeps only the part needed to check it. Your fingerprint or face is not sent to the website. Each passkey works only on the site it was made for, so a fake site cannot trick you out of it.

On Game9K, players aged 18 or over who are signed in and have given their birth year can add one: open **Settings**, go to **Passkeys** and press **Add a passkey for this device**. Some devices and browsers cannot use it yet; you can still sign in the way you did before, with Google for example.

## Example

Mum has added a passkey on her phone. Next time, on the sign-in page, she presses “Sign in with a passkey”, unlocks the phone and is in, with nothing to type.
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
