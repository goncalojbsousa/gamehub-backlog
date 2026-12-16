import type { PlayComboGame } from './playcombo';

/**
 * Games made by Game9K, served from `public/g/`. They report every round and
 * its score through `public/g/g9k.js`, so personal bests, "Thách bạn" (C2) and
 * the "Chơi cùng bạn" shelf work with them; publishers' embeds send no score.
 *
 * The URL is a path on this site. GameCuration rows (skills, hasResultSdk) come
 * from migration 20261217090000_own_games.
 */
export const ownGames: PlayComboGame[] = [
    {
        id: 'g9k-lat-the',
        title: 'Lật thẻ trí nhớ',
        url: '/g/lat-the.html',
        image: '/g/covers/lat-the.png',
        description: 'Lật hai thẻ giống nhau để ghi điểm qua 3 bàn. Càng ít lật sai và càng nhanh thì điểm càng cao. Memory matching game.',
        category: 'memory',
    },
    {
        id: 'g9k-tinh-nham',
        title: 'Tính nhẩm 60 giây',
        url: '/g/tinh-nham.html',
        image: '/g/covers/tinh-nham.png',
        description: 'Trả lời càng nhiều phép tính càng tốt trong 60 giây. Đúng liên tiếp thì điểm nhân thêm, sai bị trừ 3 giây. Mental maths game.',
        category: 'quiz',
    },
    {
        id: 'g9k-2048',
        title: 'Ghép số 2048',
        url: '/g/so-2048.html',
        image: '/g/covers/so-2048.png',
        description: 'Vuốt để dồn ô, hai ô giống nhau ghép thành một. Tính trước vài nước để đi xa hơn 2048. Classic number merging.',
        category: '2048',
    },
    {
        id: 'g9k-cham-nhanh',
        title: 'Chạm nhanh',
        url: '/g/cham-nhanh.html',
        image: '/g/covers/cham-nhanh.png',
        description: 'Chạm hình tròn xanh thật nhanh và tránh ô đỏ trong 45 giây. Càng phản xạ nhanh càng nhiều điểm. Reaction game.',
        category: 'arcade',
    },
];

const OWN_IDS: ReadonlySet<string> = new Set(ownGames.map((g) => g.id));

export function isOwnGame(id: string): boolean {
    return OWN_IDS.has(id);
}

/** Skills of our own games: the fallback shelves use it when the database is away. */
export const OWN_GAME_SKILLS: Readonly<Record<string, readonly [string, string?]>> = {
    'g9k-lat-the': ['MEMORY'],
    'g9k-tinh-nham': ['MATH'],
    'g9k-2048': ['LOGIC', 'MATH'],
    'g9k-cham-nhanh': ['REFLEX'],
};
