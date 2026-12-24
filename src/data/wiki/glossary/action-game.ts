import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'action-game',
    text: {
        vi: {
            title: 'Game hành động',
            summary: 'Game hành động là thể loại cần mắt nhanh, tay khéo và phản ứng đúng lúc.',
            body: `Mọi thứ trên màn hình chuyển động liên tục, nên bạn phải vừa nhìn vừa quyết định. Chơi vài lượt là tay quen dần. Vì cần tập trung cao, loại game này dễ làm mỏi mắt, nhớ nghỉ giữa các lượt.

## Ví dụ

Trong Bắn sao trong vòng tròn, bạn vừa lái phi thuyền né vật thể bay tới, vừa ngắm bắn.
`,
            infobox: { 'Cách gọi khác': 'hành động' },
        },
        en: {
            title: 'Action game',
            summary: 'An action game is a genre that calls for quick eyes, steady hands and good timing.',
            body: `Everything on the screen keeps moving, so you watch and decide at the same time. After a few rounds your hands get used to it. Because it takes so much focus, this kind of game can tire your eyes, so rest between rounds.

## Example

In Circle Star Shooter, you steer a ship around objects flying in while also taking aim.
`,
        },
    },
    gameIds: ['g9k-ban-sao'],
    related: ['glossary/game-genre', 'glossary/reflex', 'glossary/latency'],
    newsSlugs: ['star-raid-guide'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
