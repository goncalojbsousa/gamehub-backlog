import type { WikiPage } from '@/src/lib/wiki/types';

export default {
    category: 'glossary',
    slug: 'two-players-one-device',
    text: {
        vi: {
            title: 'Hai người cùng máy',
            summary: 'Hai người cùng máy là chế độ để hai bạn chơi chung trên một điện thoại, máy tính bảng hoặc máy tính.',
            body: `Hai người có thể thay phiên nhau đi, hoặc cùng chơi một lúc, mỗi người một nửa màn hình. Không cần tài khoản thứ hai hay mạng riêng. Đây là cách dễ nhất để cả nhà chơi cùng nhau.

## Ví dụ

Hai anh em ngồi đối diện, đặt điện thoại ở giữa và chơi Ô ăn quan. Thẻ sáng lên cho biết đang tới lượt ai.
`,
            infobox: { 'Cách gọi khác': 'hai người một máy, 2 người cùng máy' },
        },
        en: {
            title: 'Two players, one device',
            summary: 'Two players, one device is a mode where two people play together on the same phone, tablet or computer.',
            body: `You either take turns or play at the same time, each with half of the screen. There is no need for a second account or a private network. It is the easiest way for a family to play together.

## Example

Two siblings sit face to face with a phone between them and play O An Quan, a Vietnamese mancala. A lit card shows whose turn it is.
`,
            infobox: { 'Also called': 'two players on one device' },
        },
    },
    gameIds: ['g9k-o-an-quan', 'g9k-co-caro'],
    related: ['glossary/single-player', 'glossary/cooperative-play'],
    sources: [],
    updated: '2026-12-24',
} satisfies WikiPage;
