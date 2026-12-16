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

/** @type {import('next').NextConfig} */
const nextConfig = {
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
            ...OWN_GAME_SLUGS.map(([id, slug]) => ({ source: `/play/${id}`, destination: `/play/${slug}`, permanent: true })),
        ];
    },
    async rewrites() {
        return OWN_GAME_SLUGS.map(([id, slug]) => ({ source: `/play/${slug}`, destination: `/play/${id}` }));
    },
};

export default nextConfig;
