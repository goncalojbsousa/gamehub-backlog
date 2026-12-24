import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'great-great-grandparent',
    text: {
        vi: {
            title: 'Cao tổ',
            summary: 'Cao tổ là cha mẹ của cụ, tức đời thứ tư phía trên mình; miền Bắc gọi là kị, miền Nam gọi là ông sơ, bà sơ.',
            body: `Đi ngược lên từ mình: cha mẹ, ông bà, cụ, rồi tới cao tổ. Mỗi người có 16 người ở đời này, tính cả họ nội và họ ngoại.

## Gọi thế nào?

- **Miền Bắc:** kị, cũng viết là kỵ.
- **Miền Nam:** ông sơ, bà sơ.

## Hay nhầm

Ông cố không phải là cao tổ. Ông cố là cha của ông, tức tằng tổ, đời thứ ba. Cha của ông cố mới là cao tổ.

Trong sử sách, "Cao Tổ" còn là danh hiệu của một số vị vua mở đầu một triều đại.

## Ví dụ

Bà của bạn cũng từng có bà. Người bà ấy là kị (bà sơ) của bạn.

Xem đủ các đời ở trang [18 đời tổ tông](/wiki/world/eighteen-generations).
`,
            infobox: { 'Cách gọi khác': 'cao tổ phụ, cao tổ mẫu, kị ông, kị bà, ông sơ, bà sơ', 'Chữ Hán': '高祖', 'Đời': '+4' },
        },
        en: {
            title: 'Great-great-grandparent',
            summary: 'A great-great-grandparent is a parent of your great-grandparent, four generations above you: "cao tổ" in Sino-Vietnamese.',
            body: `Go up from yourself: parents, grandparents, great-grandparents, and then this generation. Everyone has 16 people here, counting both sides of the family.

## In Vietnamese

- **North:** kị, also spelled kỵ.
- **South:** ông sơ for a man, bà sơ for a woman.

## A common mix-up

In the South, "ông cố" is a great-grandfather, one step closer to you.

## Example

Your grandmother had a grandmother of her own. That person is your great-great-grandmother.

See every step on the page [Eighteen generations](/wiki/world/eighteen-generations).
`,
            infobox: { 'Also called': 'cao tổ', 'In Chinese characters': '高祖', 'Step': '+4' },
        },
    },
    related: ['world/eighteen-generations', 'glossary/great-great-grandchild'],
    sources: [
        { title: 'Liên hiệp các Hội KH&KT Việt Nam: Bàn về phương pháp và thuật ngữ gia phả học', url: 'https://vusta.vn/ban-ve-phuong-phap-va-thuat-ngu-gia-pha-hoc-p84366.html', accessed: '2026-12-24' },
        { title: 'Thanh Niên: Cháu-chắt-chút-chít và các tên gọi thứ bậc truyền thống trong gia đình người Việt', url: 'https://thanhnien.vn/chau-chat-chut-chit-va-cac-ten-goi-thu-bac-truyen-thong-trong-gia-dinh-nguoi-viet-xua-va-nay-1851495736.htm', accessed: '2026-12-24' },
        { title: 'Hán Điển (漢典): 九族 (cửu tộc)', url: 'https://zdic.net/hant/%E4%B9%9D%E6%97%8F', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
