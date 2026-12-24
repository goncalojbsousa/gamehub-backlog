import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'algorithm',
    text: {
        vi: {
            title: 'Thuật toán',
            summary: 'Thuật toán là một dãy bước rõ ràng, làm lần lượt theo thì giải được một bài toán hoặc xong một việc.',
            body: `Máy tính chỉ làm đúng những gì được bảo, nên từng bước phải thật cụ thể và đúng thứ tự. Cùng một việc có thể có nhiều thuật toán; cái tốt vừa cho kết quả đúng vừa ít bước. Con người cũng dùng thuật toán mỗi ngày mà không để ý.

## Ví dụ

Công thức nấu mì là một thuật toán: đun sôi nước, cho mì vào, chờ 3 phút, tắt bếp. Đảo thứ tự là hỏng món.
`,
            infobox: { 'Cách gọi khác': 'giải thuật' },
        },
        en: {
            title: 'Algorithm',
            summary: 'An algorithm is a list of clear steps that solves a problem or finishes a task when you follow them in order.',
            body: `A computer does exactly what it is told, so every step has to be precise and in the right place. One task can have many algorithms; a good one gives the right answer in few steps. People use algorithms every day without noticing.

## Example

A noodle recipe is an algorithm: boil the water, add the noodles, wait 3 minutes, turn off the stove. Change the order and the dish is spoiled.
`,
        },
    },
    gameIds: ['g9k-command-car', 'g9k-river-detective'],
    related: ['glossary/loop', 'glossary/rover'],
    sources: [
        { title: 'NIST Dictionary of Algorithms and Data Structures: algorithm', url: 'https://xlinux.nist.gov/dads/HTML/algorithm.html', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
