import type { PlayComboGame } from './playcombo';

/**
 * Games made by Game9K, served from `public/g/`. They report every round and
 * its score through `public/g/g9k.js`, so personal bests, "Thách bạn" (C2) and
 * the "Chơi cùng bạn" shelf work with them; publishers' embeds send no score.
 *
 * The URL is a path on this site. GameCuration rows (skills, hasResultSdk) come
 * from migrations 20261217090000_own_games and 20261224090000_own_game_snow_plow.
 */
export const ownGames: PlayComboGame[] = [
    {
        id: 'g9k-lat-the',
        title: 'Lật thẻ trí nhớ',
        url: '/g/memory-match.html',
        image: '/g/covers/memory-match.png',
        description: 'Lật hai thẻ giống nhau để ghi điểm qua 3 bàn. Càng ít lật sai và càng nhanh thì điểm càng cao. Memory matching game.',
        category: 'memory',
    },
    {
        id: 'g9k-tinh-nham',
        title: 'Tính nhẩm 60 giây',
        url: '/g/mental-math.html',
        image: '/g/covers/mental-math.png',
        description: 'Trả lời càng nhiều phép tính càng tốt trong 60 giây. Đúng liên tiếp thì điểm nhân thêm, sai bị trừ 3 giây. Mental maths game.',
        category: 'quiz',
    },
    {
        id: 'g9k-2048',
        title: 'Ghép số 2048',
        url: '/g/merge-2048.html',
        image: '/g/covers/merge-2048.png',
        description: 'Vuốt để dồn ô, hai ô giống nhau ghép thành một. Tính trước vài nước để đi xa hơn 2048. Classic number merging.',
        category: '2048',
    },
    {
        id: 'g9k-cham-nhanh',
        title: 'Chạm nhanh',
        url: '/g/quick-tap.html',
        image: '/g/covers/quick-tap.png',
        description: 'Chạm hình tròn xanh thật nhanh và tránh ô đỏ trong 45 giây. Càng phản xạ nhanh càng nhiều điểm. Reaction game.',
        category: 'arcade',
    },
    {
        id: 'g9k-xe-ui-tuyet',
        title: 'Xe ủi tuyết',
        url: '/g/snow-plow.html',
        image: '/g/covers/snow-plow.png',
        description: 'Lái xe ủi trên hành tinh tuyết 3D, dọn càng nhiều tuyết càng tốt trong 3 phút, ném bóng tuyết hạ trùm và nâng cấp máy ủi. 3D snow plow game.',
        category: 'arcade',
    },
];

/**
 * The address of each own game, in English like every other address. The ids
 * above stay: play history, scores and GameCuration are stored under them.
 * next.config.mjs holds the same pairs (tests/player/addresses.test.ts).
 */
const PUBLIC_SLUGS: Readonly<Record<string, string>> = {
    'g9k-lat-the': 'g9k-memory-match',
    'g9k-tinh-nham': 'g9k-mental-math',
    'g9k-cham-nhanh': 'g9k-quick-tap',
};

/** `/play/…` address of a game. */
export function playPath(id: string): string {
    return `/play/${PUBLIC_SLUGS[id] ?? id}`;
}

/** The stored id behind an address, for links people paste. */
export function idFromSlug(slug: string): string {
    return Object.keys(PUBLIC_SLUGS).find((id) => PUBLIC_SLUGS[id] === slug) ?? slug;
}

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
    'g9k-xe-ui-tuyet': ['REFLEX', 'LOGIC'],
};
