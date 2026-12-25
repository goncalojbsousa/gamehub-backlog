import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'loop',
    text: {
        vi: {
            title: 'Vòng lặp',
            summary: 'Vòng lặp là lệnh bảo máy tính làm lại một nhóm bước nhiều lần, thay vì viết đi viết lại.',
            body: `Vòng lặp có thể chạy một số lần định trước, hoặc chạy tới khi một điều kiện xảy ra. Nhờ nó, chương trình ngắn hơn và dễ sửa hơn. Nếu quên cho điểm dừng, vòng lặp sẽ chạy mãi; người lập trình gọi đó là lặp vô hạn.

## Ví dụ

Thay vì xếp bốn lần “đi tới, rẽ phải”, bạn viết “lặp 4 lần: đi tới, rẽ phải” và xe chạy thành hình vuông.
`,
            infobox: { 'Cách gọi khác': 'lệnh lặp' },
        },
        en: {
            title: 'Loop',
            summary: 'A loop tells a computer to repeat a group of steps, so you do not have to write them again and again.',
            body: `It can run a set number of times or keep going until something happens. Loops make programs shorter and easier to fix. If you forget to give one a stopping point, it runs forever; programmers call that an infinite loop.

## Example

Instead of placing “forward, turn right” four times, you write “repeat 4 times: forward, turn right” and the rover drives a square.
`,
            infobox: { 'Also called': 'programming loop' },
        },
    },
    gameIds: ['g9k-command-car'],
    related: ['glossary/algorithm', 'glossary/rover'],
    sources: [
        { title: 'Code.org CS Principles: Vocabulary', url: 'https://curriculum.code.org/csp-19/vocab/', accessed: '2026-12-24' },
    ],
    commonTitle: ['vi', 'en'],
    updated: '2026-12-24',
} satisfies WikiPage;
