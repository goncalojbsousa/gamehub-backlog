import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'nine-kindreds',
    text: {
        vi: {
            title: 'Cửu tộc',
            summary: 'Cửu tộc là chín đời trong một dòng họ kể cả mình, thường tính từ cao tổ ở trên xuống tới huyền tôn ở dưới.',
            body: `"Cửu" là chín, "tộc" là họ hàng. Theo cách tính quen thuộc, chín đời ấy là: kị, cụ, ông bà, cha mẹ, **mình**, con, cháu, chắt, chút.

## Ví dụ

Sách dạy chữ xưa *Tam tự kinh* kể chín đời này theo thứ tự từ trên xuống: cao, tằng, tổ, phụ, thân (mình), tử, tôn, rồi tới tằng và huyền.

## Một cách tính khác

Sách xưa còn có cách tính cửu tộc theo ba bên: bốn nhóm họ bên cha, ba nhóm họ bên mẹ và hai nhóm họ bên vợ.

## Hay nhầm

Cửu tộc có chín đời và tính cả mình. [18 đời tổ tông](/wiki/world/eighteen-generations) thường được hiểu là chín đời trên cộng chín đời dưới, không tính mình.
`,
            infobox: { 'Chữ Hán': '九族', 'Gồm': '4 đời trên, mình, 4 đời dưới' },
        },
        en: {
            title: 'Nine kindreds',
            summary: 'The nine kindreds are nine generations of one family including yourself, usually from four generations above to four below.',
            body: `In the usual count the nine are: great-great-grandparents, great-grandparents, grandparents, parents, **you**, children, grandchildren, great-grandchildren and great-great-grandchildren.

## Example

The *Three Character Classic*, an old Chinese schoolbook, lists the nine from the top down, from great-great-grandparents to great-great-grandchildren.

## Another count

Old books also count nine groups of relatives instead: four on the father's side, three on the mother's side and two on the wife's side.

## A common mix-up

The nine kindreds include you. The [eighteen generations](/wiki/world/eighteen-generations) are usually nine above and nine below, without you.
`,
            infobox: { 'Also called': 'cửu tộc', 'In Chinese characters': '九族', 'Made of': '4 generations above, you, 4 below' },
        },
    },
    related: ['world/eighteen-generations', 'glossary/great-great-grandparent', 'glossary/great-great-grandchild'],
    sources: [
        { title: 'Hán Điển (漢典): 九族 (cửu tộc)', url: 'https://zdic.net/hant/%E4%B9%9D%E6%97%8F', accessed: '2026-12-24' },
    ],
    updated: '2026-12-24',
} satisfies WikiPage;
