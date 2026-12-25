import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'invite-code',
    text: {
        vi: {
            title: 'Mã mời',
            summary: 'Mã mời là một mã ngắn để người quen vào đúng nhóm của bạn; không có mã thì không vào được.',
            body: `Nhóm bạn và nhóm gia đình trên Game9K chỉ mở bằng mã mời, và mã dùng được trong 24 giờ. Hãy gửi mã trực tiếp cho người bạn biết ngoài đời. Đừng đăng mã ở nơi ai cũng thấy, vì người lạ có thể dùng nó.

## Ví dụ

Bạn tạo nhóm “Nhà mình”, gửi mã cho ông bà qua điện thoại. Ông bà nhập mã là vào nhóm.
`,
            infobox: { 'Cách gọi khác': 'mã mời nhóm' },
        },
        en: {
            title: 'Invite code',
            summary: 'An invite code is a short code that lets people you know into your group; without it nobody can join.',
            body: `Friend groups and family groups on Game9K open only with an invite code, and a code works for 24 hours. Send it directly to people you know in real life. Do not post it where everyone can see, because a stranger could use it.

## Example

You create a group called “Our home” and send the code to your grandparents by phone. They type it in and join.
`,
            infobox: { 'Also called': 'invitation code' },
        },
    },
    related: ['world/family-groups', 'glossary/parent-companion', 'glossary/nickname', 'glossary/privacy'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
