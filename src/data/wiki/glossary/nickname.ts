import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'nickname',
    text: {
        vi: {
            title: 'Biệt danh',
            summary: 'Biệt danh là cái tên bạn tự đặt để dùng khi chơi, thay cho tên thật.',
            body: `Một biệt danh tốt thì vui, dễ nhớ và không để lộ bạn là ai. Đừng ghép tên thật với năm sinh, tên trường hay số điện thoại. Trong nhóm bạn và nhóm gia đình trên Game9K, mọi người thấy nhau bằng biệt danh.

## Ví dụ

“CáoThíchCamSành” là biệt danh hay. “LanLop5ATruongX” thì không, vì nó cho biết tên, lớp và trường.
`,
            infobox: { 'Cách gọi khác': 'nickname' },
        },
        en: {
            title: 'Nickname',
            summary: 'A nickname is a name you choose for playing, used instead of your real name.',
            body: `A good one is fun, easy to remember and gives nothing away about who you are. Do not mix your real name with your birth year, school or phone number. In friend groups and family groups on Game9K, members see each other by nickname.

## Example

“FoxWhoLovesOranges” is a good nickname. “LanClass5SchoolX” is not, because it gives away a name, a class and a school.
`,
        },
    },
    related: ['glossary/personal-information', 'glossary/leaderboard', 'glossary/privacy'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
