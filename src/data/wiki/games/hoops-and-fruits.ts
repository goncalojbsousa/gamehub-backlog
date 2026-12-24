import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'games',
    slug: 'hoops-and-fruits',
    text: {
        vi: {
            title: 'Hoops & Fruits',
            summary: 'Hoops & Fruits là game ném vòng: thả vòng trùm lên trái cây, trúng nhiều trái cùng lúc thì được nhiều điểm hơn.',
            body: `Hoops & Fruits là game ném vòng với những loại trái cây nhiều màu. Bạn thả chiếc vòng sao cho nó trùm lên trái cây. Một vòng trúng nhiều trái cùng lúc thì được nhiều điểm hơn.

## Cách chơi theo nhà phát hành

Kéo chiếc vòng bằng ngón tay hoặc chuột rồi thả xuống chỗ trái cây. Các màn khó dần lên, và về sau bạn cần thả chính xác hơn.

- **Nhắm chỗ trái cây nằm sát nhau.** Đó là nơi một vòng trúng được nhiều trái nhất.

## Dành cho ai

Game hợp với bạn nhỏ và với người muốn thư giãn vài phút. Luật chỉ có một câu nên ai cũng vào chơi được ngay.
`,
            infobox: { 'Chế độ': '1 người', 'Thể loại': 'Ném vòng' },
        },
        en: {
            title: 'Hoops & Fruits',
            summary: 'Hoops & Fruits is a ring-toss game: drop hoops over the fruit, and score more by catching several at once.',
            body: `Hoops & Fruits is a ring-toss game with colourful fruit. You drop a hoop so that it lands around the fruit. Catch several pieces with one hoop and you score more.

## How to play, according to the publisher

Drag the hoop with a finger or the mouse and let it go over the fruit. Levels get harder, and later ones ask for more careful drops.

- **Aim where the fruit sits close together.** That is where one hoop catches the most.

## Who is it for?

Younger children, and anyone who wants to unwind for a few minutes. There is really only one rule, so everybody can join in.
`,
            infobox: { Modes: '1 player', Genre: 'Ring toss' },
        },
    },
    gameIds: ['hoops-and-fruits'],
    related: ['games/g9k-tower-stack', 'games/breakit', 'games/golf-orbit'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
