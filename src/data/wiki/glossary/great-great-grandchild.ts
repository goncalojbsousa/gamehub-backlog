import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'great-great-grandchild',
    text: {
        vi: {
            title: 'Huyền tôn',
            summary: 'Huyền tôn là con của chắt, đời thứ tư phía dưới mình; ngày thường hay gọi là chút, có nơi gọi là chít.',
            body: `Đi xuống từ mình: con, cháu, chắt, rồi tới huyền tôn. Nếu mình là huyền tôn của một người, thì người ấy là kị (ông sơ, bà sơ) của mình.

## Chút hay chít?

Hay gặp nhất ngày nay: chút là con của chắt, chít là con của chút. Nhưng có nơi, có sách gọi ngược lại. Muốn nói cho rõ thì nói "con của chắt".

## Ví dụ

Kị của bạn có con là cụ, cháu là ông bà, chắt là cha mẹ bạn. Bạn là huyền tôn của kị.

Xem đủ các đời ở trang [18 đời tổ tông](/wiki/world/eighteen-generations).
`,
            infobox: { 'Tên thường gọi': 'chút, có nơi là chít', 'Chữ Hán': '玄孫', 'Đời': '−4' },
        },
        en: {
            title: 'Great-great-grandchild',
            summary: 'A great-great-grandchild is the child of your great-grandchild, four generations below you: "huyền tôn" in Sino-Vietnamese.',
            body: `Go down from yourself: child, grandchild, great-grandchild, and then this generation. To them, you would be a great-great-grandparent.

## In Vietnamese

The everyday word is usually *chút*. Some places and some books say *chít*, which more often means the generation after that.

## Example

Your great-great-grandparent’s great-grandchild is your parent. You are the next one down: the great-great-grandchild.

See every step on the page [Eighteen generations](/wiki/world/eighteen-generations).
`,
            infobox: { 'Also called': 'huyền tôn', 'In Chinese characters': '玄孫', 'Step': '−4' },
        },
    },
    related: ['world/eighteen-generations', 'glossary/great-great-grandparent'],
    sources: [
        { title: 'Nhĩ Nhã, thiên Thích thân (爾雅·釋親), Chinese Text Project', url: 'https://ctext.org/er-ya/shi-qin', accessed: '2026-12-24' },
        { title: 'Liên hiệp các Hội KH&KT Việt Nam: Bàn về phương pháp và thuật ngữ gia phả học', url: 'https://vusta.vn/ban-ve-phuong-phap-va-thuat-ngu-gia-pha-hoc-p84366.html', accessed: '2026-12-24' },
        { title: 'Thanh Niên: Cháu-chắt-chút-chít và các tên gọi thứ bậc truyền thống trong gia đình người Việt', url: 'https://thanhnien.vn/chau-chat-chut-chit-va-cac-ten-goi-thu-bac-truyen-thong-trong-gia-dinh-nguoi-viet-xua-va-nay-1851495736.htm', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
