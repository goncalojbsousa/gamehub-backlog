import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'saved-progress',
    text: {
        vi: {
            title: 'Lưu tiến độ',
            summary: 'Lưu tiến độ là ghi nhớ bạn đang chơi tới đâu, để lần sau mở lại thì chơi tiếp đúng chỗ đó.',
            body: `Nếu bạn chưa đăng nhập, bản lưu nằm trên chính máy đang dùng. Nếu đã đăng nhập, các game có hỗ trợ sẽ lưu vào tài khoản, nên đổi máy vẫn chơi tiếp được. Xoá dữ liệu trình duyệt có thể làm mất bản lưu chỉ nằm trên máy.

## Ví dụ

Bạn chơi Chip Ghép Phân Tử trên máy tính, tối mở lại bằng điện thoại cùng tài khoản và vào đúng bài đang làm dở.
`,
            infobox: { 'Cách gọi khác': 'lưu tiến trình, bản lưu' },
        },
        en: {
            title: 'Saved progress',
            summary: 'Saved progress is a record of how far you got, so you can carry on from the same place next time.',
            body: `If you are not signed in, the save stays on the device you are using. If you are signed in, games that support it save to your account, so you can continue on another device. Clearing your browser data can erase a save that exists only on that device.

## Example

You play Chip Builds Molecules on a computer, then open it on your phone with the same account and find the task you left halfway.
`,
            infobox: { 'Also called': 'saved game' },
        },
    },
    gameIds: ['g9k-molecule-lab'],
    related: ['glossary/cookie', 'glossary/sign-out', 'glossary/browser-game'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
