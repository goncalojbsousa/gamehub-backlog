import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ownGameBuilds } from './tools/catalog/own-game-builds.mjs';
import newsList from './tools/news/list.cjs';
import wikiList from './tools/wiki/list.cjs';

// Bài Viết từ Chip (doc 94): the list of articles, gathered before anything imports it.
newsList.write();
// Wiki Game9K (doc 117): same for its pages.
wikiList.write();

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
    // 19/12/2026, skill game9k-english-urls (docs/nghiep-vu/46-duong-dan-tieng-anh.md).
    ['/events/mua-giang-sinh', '/events/christmas-season'],
    ['/api/story/tet', '/api/story/lunar-new-year'],
    // 2026-12-19: own-game files of public/g/ (doc 46).
    ['/g/caro.html', '/g/gomoku.html'],
    ['/g/caro.js', '/g/gomoku.js'],
    ['/g/co-vua-3d.html', '/g/chess-3d.html'],
    ['/g/co-vua-3d.js', '/g/chess-3d.js'],
    ['/g/co-vua-core.js', '/g/chess-core.js'],
    ['/g/co-vua-thang-dau-3d.js', '/g/chess-ladder-3d.js'],
    ['/g/co-vua-thang-dau-doi-thu.js', '/g/chess-ladder-opponents.js'],
    ['/g/co-vua-thang-dau-worker.js', '/g/chess-ladder-worker.js'],
    ['/g/co-vua-thang-dau.html', '/g/chess-ladder.html'],
    ['/g/co-vua-thang-dau.js', '/g/chess-ladder.js'],
    ['/g/gap-chuoi-core.js', '/g/chain-fold-core.js'],
    ['/g/gap-chuoi.html', '/g/chain-fold.html'],
    ['/g/gap-chuoi.js', '/g/chain-fold.js'],
    ['/g/o-an-quan.html', '/g/mandarin-square-capturing.html'],
    ['/g/o-an-quan.js', '/g/mandarin-square-capturing.js'],
    ['/g/covers/caro-320.webp', '/g/covers/gomoku-320.webp'],
    ['/g/covers/caro.png', '/g/covers/gomoku.png'],
    ['/g/covers/caro.webp', '/g/covers/gomoku.webp'],
    ['/g/covers/co-vua-3d-320.webp', '/g/covers/chess-3d-320.webp'],
    ['/g/covers/co-vua-3d.png', '/g/covers/chess-3d.png'],
    ['/g/covers/co-vua-3d.webp', '/g/covers/chess-3d.webp'],
    ['/g/covers/co-vua-thang-dau-320.webp', '/g/covers/chess-ladder-320.webp'],
    ['/g/covers/co-vua-thang-dau.png', '/g/covers/chess-ladder.png'],
    ['/g/covers/co-vua-thang-dau.webp', '/g/covers/chess-ladder.webp'],
    ['/g/covers/gap-chuoi-320.webp', '/g/covers/chain-fold-320.webp'],
    ['/g/covers/gap-chuoi.png', '/g/covers/chain-fold.png'],
    ['/g/covers/gap-chuoi.webp', '/g/covers/chain-fold.webp'],
    ['/g/covers/o-an-quan-320.webp', '/g/covers/mandarin-square-capturing-320.webp'],
    ['/g/covers/o-an-quan.png', '/g/covers/mandarin-square-capturing.png'],
    ['/g/covers/o-an-quan.webp', '/g/covers/mandarin-square-capturing.webp'],
];

/** Whole folders that moved: every path under the old one goes to the same path under the new one. */
export const MOVED_TREES = [
    // A word the content rules keep off every address (docs/quy-tac); POST keeps its method on a 308.
    ['/api/three-body', '/api/orbit-lab'],
];

/**
 * URL-1 (20/12/2026): the camelCase API routes became lowercase and hyphenated. The old
 * address is rewritten to the new one inside the server (no redirect: method, body, cookies
 * and query string reach the route unchanged), so old clients, cached pages and bookmarks
 * keep working. Keep at least until 12/2027 (docs/nghiep-vu/46-duong-dan-tieng-anh.md).
 */
export const API_RENAMES = [
    ['/api/admin/getLogs', '/api/admin/logs'],
    ['/api/admin/getReviews', '/api/admin/reviews'],
    ['/api/admin/getStats', '/api/admin/stats'],
    ['/api/admin/getUserLogs', '/api/admin/user-logs'],
    ['/api/admin/getUsers', '/api/admin/users'],
    ['/api/admin/testSecurity', '/api/admin/security-test'],
    ['/api/game/checkUserHasGames', '/api/game/user-has-games'],
    ['/api/game/getAllGameStatusByUserId', '/api/game/user-statuses'],
    ['/api/game/getGameRating', '/api/game/rating'],
    ['/api/game/getGameStatus', '/api/game/status'],
    ['/api/game/getMultipleGameStatus', '/api/game/statuses'],
    ['/api/game/removeGameStatus', '/api/game/remove-status'],
    ['/api/game/updateGameStatus', '/api/game/update-status'],
    ['/api/profile/getInitialData', '/api/profile/initial-data'],
    ['/api/review/createReview', '/api/review/create'],
    ['/api/review/deleteReview', '/api/review/delete'],
    ['/api/review/getGameReviews', '/api/review/game-reviews'],
    ['/api/review/getUserReview', '/api/review/user-review'],
    ['/api/review/getUserReviewCount', '/api/review/user-review-count'],
    ['/api/review/getUserReviews', '/api/review/user-reviews'],
    ['/api/review/updateReview', '/api/review/update'],
    ['/api/user/banUser', '/api/user/ban'],
    ['/api/user/checkBanStatus', '/api/user/ban-status'],
    ['/api/user/checkUsername', '/api/user/check-username'],
    ['/api/user/completeSteamLink', '/api/user/complete-steam-link'],
    ['/api/user/getCurrentUser', '/api/user/current'],
    ['/api/user/getUserByUsername', '/api/user/by-username'],
    ['/api/user/getUserData', '/api/user/data'],
    ['/api/user/getUserRole', '/api/user/role'],
    ['/api/user/unbanUser', '/api/user/unban'],
    ['/api/user/unlinkSteam', '/api/user/unlink-steam'],
    ['/api/user/updateProfile', '/api/user/update-profile'],
];

/** Planet pictures in public/planets/ were named after Vietnamese theme ids: [theme id, English file name]. */
export const PLANET_IMAGES = Object.entries(JSON.parse(fs.readFileSync(new URL('./src/lib/planet/image-names.json', import.meta.url), 'utf8')));

/** Own games whose stored id is Vietnamese: [id, public slug]. Same pairs as src/data/own-games.ts. */
export const OWN_GAME_SLUGS = [
    ['g9k-lat-the', 'g9k-memory-match'],
    ['g9k-tinh-nham', 'g9k-mental-math'],
    ['g9k-cham-nhanh', 'g9k-quick-tap'],
    // 19/12/2026 (docs/nghiep-vu/46-duong-dan-tieng-anh.md): every other own game.
    ['g9k-xe-ui-tuyet', 'g9k-snow-plow'],
    ['g9k-dau-phao-tuyet', 'g9k-snow-duel'],
    ['g9k-me-cung-giang-sinh', 'g9k-snow-maze'],
    ['g9k-xay-thap', 'g9k-tower-stack'],
    ['g9k-ban-sao', 'g9k-star-raid'],
    ['g9k-o-an-quan', 'g9k-mandarin-square-capturing'],
    ['g9k-co-caro', 'g9k-gomoku'],
    ['g9k-co-vua-3d', 'g9k-chess-3d'],
    ['g9k-co-vua-thang-dau', 'g9k-chess-ladder'],
    ['g9k-xep-bi', 'g9k-five-balls'],
    ['g9k-ran-san-moi', 'g9k-snake'],
    ['g9k-do-min', 'g9k-minesweeper'],
    ['g9k-noi-so', 'g9k-number-order'],
    ['g9k-gap-chuoi', 'g9k-chain-fold'],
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
/**
 * The 12 language codes as a path pattern (src/constants/locales.ts). Rewrites
 * run after the middleware, which already moved a Vietnamese address to /vi/…
 * (docs/nghiep-vu/52-duong-dan-theo-ngon-ngu.md), so every page rewrite starts with it.
 */
export const LANG_CODES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
const LANG = `:lang(${LANG_CODES.join('|')})`;
/** The 11 prefixed languages, for redirects (they run before the middleware, on the address as typed). */
const PREFIXED_LANG = `:lang(${LANG_CODES.filter((c) => c !== 'vi').join('|')})`;

export const GAMES_REWRITES = ['shelf', 'category', null].flatMap((kind) =>
    [true, false].flatMap((sort) =>
        [true, false].map((page) => ({
            source: `/${LANG}/games`,
            has: [
                ...(kind ? [{ type: 'query', key: kind, value: GAMES_VALUE.list }] : []),
                ...(sort ? [{ type: 'query', key: 'sort', value: GAMES_VALUE.sort }] : []),
                ...(page ? [{ type: 'query', key: 'page', value: GAMES_VALUE.page }] : []),
            ],
            // A shelf wins over a category; no list at all opens the first category.
            missing: kind === 'shelf' ? [] : kind === 'category' ? [{ type: 'query', key: 'shelf' }] : [{ type: 'query', key: 'shelf' }, { type: 'query', key: 'category' }],
            destination: `/:lang/games/v/${kind ? `${kind}.:list` : 'category'}/${sort ? ':sort' : 'q'}/${page ? ':page' : '1'}`,
        })),
    ),
);

const here = path.dirname(fileURLToPath(import.meta.url));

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
    // /press reads its texts from docs/press/ when the page is (re)generated: ship them with the function.
    outputFileTracingIncludes: { '/[lang]/press': ['./docs/press/*.md'] },
    // Đường dẫn theo ngôn ngữ (doc 52): the root layout is src/app/[lang]/layout.tsx,
    // so an address that matches no page is answered by src/app/global-not-found.tsx (404).
    experimental: { globalNotFound: true },
    // Microsoft Clarity (doc 37): always written in, as '' when unset, so the
    // build can drop the consent gate and the Clarity loader entirely.
    env: {
        // The running build of each own game (doc 76 §4). Read on the server only (src/lib/expert/running-build.ts).
        OWN_GAME_BUILDS: JSON.stringify(ownGameBuilds(path.join(here, 'public'))),
        NEXT_PUBLIC_CLARITY_ID: (process.env.NEXT_PUBLIC_CLARITY_ID ?? '').trim(),
    },
    images: {
        remotePatterns: [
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
        ],
        unoptimized: true, // Disables Next.js image optimization
    },
    // Each page carries only the Vietnamese strings its files use, not all of
    // src/constants/i18n/vi.ts (19/12/2026, docs/research/giam-nang-trang-chu.md).
    webpack(config, { isServer, webpack }) {
        const src = path.join(here, 'src');
        // Đường dẫn theo ngôn ngữ (doc 52): the server renders a page with its
        // language's whole catalogue; the browser gets a stub, the strings the
        // page used arrive in its HTML.
        if (!isServer) {
            config.plugins.push(
                new webpack.NormalModuleReplacementPlugin(/[\\/]i18n[\\/]ssr-catalogue(\.ts)?$/, path.join(src, 'lib', 'i18n', 'ssr-catalogue-browser.ts')),
            );
        }
        config.module.rules.push(
            {
                test: /\.(tsx?|jsx?|mjs)$/,
                include: src,
                exclude: path.join(src, 'constants', 'i18n'),
                enforce: 'pre',
                use: [path.join(here, 'tools/i18n/vi-split.cjs')],
            },
            {
                test: path.join(src, 'constants', 'i18n', 'vi-part.ts'),
                resourceQuery: /(^|&|\?)g=/,
                enforce: 'pre',
                use: [path.join(here, 'tools/i18n/vi-part-loader.cjs')],
            },
        );
        // ANALYZE=1 npx next build: every browser module with its size and chunks in .next/analyze/client.json.
        if (process.env.ANALYZE && !isServer) {
            config.plugins.push({
                apply(compiler) {
                    compiler.hooks.done.tap('analyze', ({ compilation }) => {
                        const { chunkGraph, requestShortener } = compilation;
                        const rows = [...compilation.chunks].map((chunk) => ({
                            files: [...chunk.files],
                            modules: chunkGraph.getChunkModules(chunk).map((m) => [m.size(), m.readableIdentifier(requestShortener)]),
                        }));
                        const out = path.join(here, '.next/analyze');
                        fs.mkdirSync(out, { recursive: true });
                        fs.writeFileSync(path.join(out, 'client.json'), JSON.stringify(rows));
                    });
                },
            });
        }
        return config;
    },
    async redirects() {
        return [
            // B4: the Explorer Passport now lives on the level page.
            { source: '/passport', destination: '/gamification#badges', permanent: true },
            ...MOVED.map(([source, destination]) => ({ source, destination, permanent: true })),
            ...MOVED_TREES.map(([source, destination]) => ({ source: `${source}/:path*`, destination: `${destination}/:path*`, permanent: true })),
            ...PLANET_IMAGES.flatMap(([id, name]) => [600, 1200].map((size) => ({ source: `/planets/${id}-${size}.webp`, destination: `/planets/${name}-${size}.webp`, permanent: true }))),
            // 17/12/2026: no more PC/console lists; the home page's "Game đáng chờ" shelf went on 18/12/2026.
            { source: '/pc', destination: '/', permanent: true },
            { source: '/pc/:list*', destination: '/', permanent: true },
            // 23/12/2026: the PC/console game pages went too; old links open the games to play.
            { source: '/game/:slug', destination: '/games', permanent: true },
            { source: `/${PREFIXED_LANG}/game/:slug`, destination: '/:lang/games', permanent: true },
            ...OWN_GAME_SLUGS.map(([id, slug]) => ({ source: `/play/${id}`, destination: `/play/${slug}`, permanent: true })),
            ...OWN_GAME_SLUGS.map(([id, slug]) => ({ source: `/${PREFIXED_LANG}/play/${id}`, destination: `/:lang/play/${slug}`, permanent: true })),
        ];
    },
    async rewrites() {
        return [
            ...OWN_GAME_SLUGS.map(([id, slug]) => ({ source: `/${LANG}/play/${slug}`, destination: `/:lang/play/${id}` })),
            ...GAMES_REWRITES,
            ...API_RENAMES.map(([source, destination]) => ({ source, destination })),
        ];
    },
};

export default nextConfig;
