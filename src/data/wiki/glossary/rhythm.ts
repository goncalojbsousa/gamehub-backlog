import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'rhythm',
    text: {
        vi: {
            title: 'Nhịp điệu',
            summary: 'Nhịp điệu là cách các âm thanh dài, ngắn và khoảng lặng nối nhau theo thời gian trong một bài nhạc.',
            body: `Bên dưới nhịp điệu thường có một nhịp đều, như tiếng chân bước, mà bạn hay gõ theo. Nhịp đó nhanh hay chậm thì gọi là tốc độ. Khoảng lặng cũng quan trọng như tiếng nhạc: chờ đúng lúc rồi mới gõ thì bài mới hay.

## Ví dụ

Vỗ tay theo bài hát bạn thích: tiếng vỗ đều là nhịp, còn cách lời hát lúc nhanh lúc chậm trên nền đó là nhịp điệu.
`,
            infobox: { 'Cách gọi khác': 'tiết tấu' },
        },
        en: {
            title: 'Rhythm',
            summary: 'Rhythm is the way long sounds, short sounds and silences follow each other in time in a piece of music.',
            body: `Under the rhythm there is often a steady beat, like footsteps, which you may tap along to. How fast that beat goes is called the tempo. Silence matters as much as sound: a tune works only if you wait for the right moment to play.

## Example

Clap along to a song you like: the even claps are the beat, and the way the words move quickly or slowly over them is the rhythm.
`,
            infobox: { 'Also called': 'musical rhythm' },
        },
    },
    gameIds: ['g9k-music-hall', 'g9k-winter-bells'],
    related: ['glossary/cooperative-play'],
    sources: [
        { title: 'Lumen Learning, Music Appreciation: Rhythm', url: 'https://courses.lumenlearning.com/suny-musicapp-medieval-modern/chapter/rhythm/', accessed: '2026-12-24' },
    ],
    commonTitle: ['vi', 'en'],
    updated: '2026-12-24',
} satisfies WikiPage;
