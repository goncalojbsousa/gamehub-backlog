/** Vietnamese addresses that became English ones (16/12/2026): old links keep working. */
export const MOVED = [
    ['/playground/thu-game', '/playground/test-game'],
    ['/playground/lat-the', '/playground/memory-cards'],
    ['/playground/day-hop', '/playground/box-puzzle'],
    ['/events/giang-sinh-2026', '/events/christmas-2026'],
    ['/events/tet-2027', '/events/lunar-new-year-2027'],
    ['/g/lat-the.html', '/g/memory-match.html'],
    ['/g/tinh-nham.html', '/g/mental-math.html'],
    ['/g/so-2048.html', '/g/merge-2048.html'],
    ['/g/cham-nhanh.html', '/g/quick-tap.html'],
];

/** Own games whose stored id is Vietnamese: [id, public slug]. Same pairs as src/data/own-games.ts. */
export const OWN_GAME_SLUGS = [
    ['g9k-lat-the', 'g9k-memory-match'],
    ['g9k-tinh-nham', 'g9k-mental-math'],
    ['g9k-cham-nhanh', 'g9k-quick-tap'],
];

/**
 * `/games?category=…&sort=…&page=…` and `/games?shelf=…` are served from the
 * cached route `/games/v/<list>/<sort>/<page>` (ISR, like `/play/[id]`); the
 * address bar keeps the query. Values outside these patterns match nothing:
 * a bad page or sort opens page 1 or the default order, a bad list is a 404.
 */
const GAMES_VALUE = {
    list: '(?<list>[a-z0-9-]{1,40})',
    sort: '(?<sort>[a-z]{1,12})',
    page: '(?<page>[0-9]{1,3})',
};
export const GAMES_REWRITES = ['shelf', 'category', null].flatMap((kind) =>
    [true, false].flatMap((sort) =>
        [true, false].map((page) => ({
            source: '/games',
            has: [
                ...(kind ? [{ type: 'query', key: kind, value: GAMES_VALUE.list }] : []),
                ...(sort ? [{ type: 'query', key: 'sort', value: GAMES_VALUE.sort }] : []),
                ...(page ? [{ type: 'query', key: 'page', value: GAMES_VALUE.page }] : []),
            ],
            // A shelf wins over a category; no list at all opens the first category.
            missing: kind === 'shelf' ? [] : kind === 'category' ? [{ type: 'query', key: 'shelf' }] : [{ type: 'query', key: 'shelf' }, { type: 'query', key: 'category' }],
            destination: `/games/v/${kind ? `${kind}.:list` : 'category'}/${sort ? ':sort' : 'q'}/${page ? ':page' : '1'}`,
        })),
    ),
);

/** @type {import('next').NextConfig} */
const nextConfig = {
    // Docker images (Spaceship Hyperlift) build with NEXT_OUTPUT=standalone: a
    // self-contained server.js with only the node_modules it needs. Vercel leaves it unset.
    ...(process.env.NEXT_OUTPUT === 'standalone' ? { output: 'standalone' } : {}),
    // Next 15 streams <title>, description and Open Graph tags into <body> on
    // dynamic pages (/search, /s/<code>, /c/<code>…) unless the visitor is on its
    // short list of bots. Zalo, Messenger in-app and many link checkers are not on
    // it, so a shared link could show no picture or title. Always put them in
    // <head>: the cost is waiting for generateMetadata, which these pages need anyway.
    htmlLimitedBots: /.*/,
    // Microsoft Clarity (doc 37): always written in, as '' when unset, so the
    // build can drop the consent gate and the Clarity loader entirely.
    env: {
        NEXT_PUBLIC_CLARITY_ID: (process.env.NEXT_PUBLIC_CLARITY_ID ?? '').trim(),
    },
    images: {
        remotePatterns: [
            {
                protocol: 'https',
                hostname: 'images.igdb.com',
            },
            {
                protocol: 'https',
                hostname: 'lh3.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'lh4.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'lh5.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'lh6.googleusercontent.com',
            },
            {
                protocol: 'https',
                hostname: 'cdn.discordapp.com',
            },
            {
                protocol: 'https',
                hostname: 'www.cheapshark.com',
            },
        ],
        unoptimized: true, // Disables Next.js image optimization
    },
    async redirects() {
        return [
            // B4: the Explorer Passport now lives on the level page.
            { source: '/passport', destination: '/gamification#badges', permanent: true },
            ...MOVED.map(([source, destination]) => ({ source, destination, permanent: true })),
            // 17/12/2026: no more PC/console lists; the home page's "Game đáng chờ" shelf went on 18/12/2026.
            { source: '/pc', destination: '/', permanent: true },
            { source: '/pc/:list*', destination: '/', permanent: true },
            ...OWN_GAME_SLUGS.map(([id, slug]) => ({ source: `/play/${id}`, destination: `/play/${slug}`, permanent: true })),
        ];
    },
    async rewrites() {
        return [...OWN_GAME_SLUGS.map(([id, slug]) => ({ source: `/play/${slug}`, destination: `/play/${id}` })), ...GAMES_REWRITES];
    },
};

export default nextConfig;
