import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'sign-out',
    text: {
        vi: {
            title: 'Đăng xuất',
            summary: 'Đăng xuất là thoát tài khoản khỏi một thiết bị, để người dùng sau không vào được tài khoản của bạn.',
            body: `Trên máy của riêng mình thì không cần đăng xuất mỗi ngày. Trên máy dùng chung ở trường, thư viện hay nhà bạn thì luôn nhớ đăng xuất trước khi rời đi. Chỉ đóng tab là chưa đủ: tài khoản thường vẫn còn mở.

## Ví dụ

Bạn chơi nhờ trên máy tính nhà bạn thân. Trước khi về, bạn bấm “Đăng xuất” để không ai vô tình chơi bằng tài khoản của mình.
`,
        },
        en: {
            title: 'Sign out',
            summary: 'Signing out removes your account from a device, so the next person cannot get into it.',
            body: `On your own device there is no need to do it every day. On a shared computer at school, in a library or at a friend’s house, always sign out before you leave. Closing the tab is not enough: the account usually stays open.

## Example

You play on your best friend’s computer. Before going home you press “Sign out”, so nobody plays on your account by accident.
`,
        },
    },
    related: ['glossary/password', 'glossary/cookie', 'glossary/saved-progress'],
    sources: [],
    commonTitle: ['en'],
    updated: '2026-12-24',
} satisfies WikiPage;
