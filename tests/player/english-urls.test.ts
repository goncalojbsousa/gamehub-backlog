/**
 * Every Game9K address is English (skill game9k-english-urls, docs/nghiep-vu/46-duong-dan-tieng-anh.md):
 * route folders in src/app, the files in public/, own games' /play/ addresses, the sitemap and
 * the event pages. A new word must be added to APPROVED below, so a Vietnamese or banned word
 * cannot slip in unnoticed; a word that is not English stays only in EXCEPTIONS, with its reason.
 */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import config, { MOVED, MOVED_TREES, OWN_GAME_SLUGS, PLANET_IMAGES } from '../../next.config.mjs';
import { ownGames, playPath } from '../../src/data/own-games';
import { SITEMAP_PAGES } from '../../src/lib/seo/sitemap';
import { SEASON_PATH } from '../../src/lib/love-season/campaign';
import { SPONSOR_EVENTS } from '../../src/lib/sponsors/rules';
import { PLANET_THEMES, planetImage } from '../../src/lib/planet/themes';

/** English words the addresses use today. Add a word here when a new route or file needs it. */
const APPROVED = new Set(
    `about brand brother dad grandma grandpa law mom nephew niece sister flying fox stage accept admin api arcade astro auth badges birth box briefs card cards challenge challenges chapters check
    choices christmas claims contribution copy copyright create cron curation daily deputies docs error event events
    expert experts family feedback finder friends game games gamification gates gifts group growth guess health hearts
    in inbox insights invites join journey json lab launch launchpad leaderboard leave light link list locales log logo
    love lunar me members memory messages mine name new nightly oauth openapi orbit parents pins planet planets plans
    play player playground presence privacy profile proxy push puzzle quality quiz random rank recap register report
    review roadmap rounds rules run search season security seen session settings share shelves ship sign sitemap
    sitemaps skills sky soft sponsors stages steam story streaks studio submissions submit success support sync system
    talk terms test time universe update user verifications visit week withdraw world xml year
    apple autumn balls bubble campus cat clouds config core cover default dog dragon duel earth element exoplanets
    fire five globe goat halloween horse icon image jupiter login mars match math maze meadow mental mercury merge
    metal mid minesweeper monkey moon neptune net night number offline order ox pig placeholder plow pop quick raid
    rat realtime ring rooster saturn shell snake snow spring stack star stars sudoku summer sun tap tiger touch tower
    covers solar ball disc uranus url valentine venus water wide winter wood worker zodiac
    mandarin square capturing gomoku chess ladder opponents chain fold kit
    garage items back backpack base beanie blue boot build builder chute classic decal dish engines filter foil frame
    goggles hat headband heatshield helmet hull lamp legs moonrock nose paint parka part rings scarf shelf strap
    sunglasses sunset sunshade trophy xmas`.split(/\s+/).filter(Boolean),
);

/** Words or whole segments that are not plain English, each with why it may stay. */
const EXCEPTIONS: Record<string, string> = {
    chip: 'Chíp, the mascot: a Game9K brand name, written without its accent (skill game9k-english-urls, rule 4).',
    '9kship': 'Game9K brand name of the group ship.',
    '9kcar': 'Game9K brand name of the car.',
    ship9k: 'Item id of 9KShip in Chíp\'s Garage (public/brand/chip-items/), a Game9K brand name; item ids never change (doc 44).',
    car9k: 'Item id of 9KCar in Chíp\'s Garage, a Game9K brand name; item ids never change (doc 44).',
    tet: 'Tết, the Vietnamese New Year: name of the apricot-blossom decal (decal-tet); item ids never change (doc 44).',
    g: 'Folder of the own games, public/g/: one letter keeps the game addresses short.',
    g9k: 'Game9K brand prefix of own games and of public/g/g9k.js.',
    c: 'Short challenge link /c/<code>: one letter keeps the shared link short.',
    s: 'Short share link /s/<code>.',
    v: 'Internal cached list route /games/v/…, reached by a rewrite of /games?…, never shown in the address bar.',
    exo: 'Exoplanets folder (public/planets/exo/), the usual short form in astronomy.',
    og: 'Open Graph, a web standard name (og-default.jpg).',
    sw: 'Service worker file name, sw.js.',
    fx: 'Effects helper public/g/fx.js.',
    bg: 'Background (login-bg.webp).',
    '3d': 'Three-dimensional.',
    // Legacy API routes in camelCase (before 12/2026). Internal: only the site's own code calls
    // them, players never see or share them and search engines do not index /api/. Renaming
    // them means changing every caller at once; left for a later pass, see doc 46.
    ...Object.fromEntries(
        `banUser checkBanStatus checkUserHasGames checkUsername completeSteamLink createReview deleteReview
        getAllGameStatusByUserId getCurrentUser getGameByIds getGameRating getGameReviews getGameStatus getInitialData
        getLogs getMultipleGameStatus getReviews getStats getUserByUsername getUserData getUserLogs getUserReview
        getUserReviewCount getUserReviews getUserRole getUsers removeGameStatus testSecurity unbanUser unlinkSteam
        updateGameStatus updateProfile updateReview`
            .split(/\s+/)
            .filter(Boolean)
            .map((s) => [s, 'Legacy internal API in camelCase (doc 46).']),
    ),
};

/**
 * Own-game files in public/g/ still named in Vietnamese. They move once the branches that edit
 * them have merged (chip-kit, #187, #189): tools/urls/rename-own-game-files.mjs renames them,
 * adds the redirects and empties this list.
 */
const PENDING_GAME_FILES = new Set([
    'caro.html', 'caro.js', 'caro.png', 'caro.webp', 'caro-320.webp',
    'co-vua-3d.html', 'co-vua-3d.js', 'co-vua-3d.png', 'co-vua-3d.webp', 'co-vua-3d-320.webp',
    'co-vua-core.js',
    'co-vua-thang-dau.html', 'co-vua-thang-dau.js', 'co-vua-thang-dau.png', 'co-vua-thang-dau.webp', 'co-vua-thang-dau-320.webp',
    'co-vua-thang-dau-3d.js', 'co-vua-thang-dau-doi-thu.js', 'co-vua-thang-dau-worker.js',
    'gap-chuoi.html', 'gap-chuoi.js', 'gap-chuoi-core.js', 'gap-chuoi.png', 'gap-chuoi.webp', 'gap-chuoi-320.webp',
    'o-an-quan.html', 'o-an-quan.js', 'o-an-quan.png', 'o-an-quan.webp', 'o-an-quan-320.webp',
]);

/** Never in an address, English or not (docs/quy-tac: story names, gambling, religion, aliens). */
const BANNED = [/three-?body/, /\b3-?body/, /tam-?the/, /trisolar/, /casino/, /gambl/, /\bbet(ting)?\b/, /jackpot/, /\bslot/, /alien/, /\bufo\b/, /church|temple|pagoda/];

const CLEAN = /^[a-z0-9][a-z0-9.-]*$/;

/** File types: the extension is not a word. */
const EXTENSION = /\.(html|js|css|json|png|jpg|webp|svg|ico|txt|xml|map|wasm|glb|mp3|ogg)$/;

function words(segment: string): string[] {
    return segment.replace(EXTENSION, '').split(/[-.]/).filter((w) => w && !/^\d+$/.test(w));
}

function problems(segment: string): string[] {
    if (EXCEPTIONS[segment]) return [];
    const out: string[] = [];
    if (!CLEAN.test(segment)) out.push(`"${segment}" is not lowercase a-z, 0-9, "-" and "."`);
    for (const w of words(segment)) if (!APPROVED.has(w) && !EXCEPTIONS[w]) out.push(`"${w}" in "${segment}" is not an approved English word`);
    for (const r of BANNED) if (r.test(segment)) out.push(`"${segment}" matches banned ${r}`);
    return out;
}

function routeSegments(): string[] {
    const out = new Set<string>();
    const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
            const f = path.join(dir, name);
            if (!statSync(f).isDirectory()) continue;
            // Route groups "(legal)" and dynamic "[slug]" are not words in the address.
            if (!name.startsWith('(') && !name.startsWith('[')) out.add(name);
            walk(f);
        }
    };
    walk('src/app');
    return [...out];
}

function publicFiles(dir = 'public', out: string[] = []): string[] {
    for (const name of readdirSync(dir)) {
        const f = path.join(dir, name);
        if (f === path.join('public', 'g', 'vendor')) continue; // third-party libraries keep their own names
        if (name.startsWith('.')) continue; // .gitkeep and the like are never served as pages
        if (statSync(f).isDirectory()) {
            out.push(name);
            publicFiles(f, out);
        } else out.push(name);
    }
    return out;
}

test('every route folder in src/app is English, lowercase and free of banned words', () => {
    const bad = routeSegments().flatMap(problems);
    assert.deepEqual(bad, []);
});

test('every file name in public/ is English (own-game files waiting for their branches aside)', () => {
    const bad = publicFiles()
        .filter((n) => !PENDING_GAME_FILES.has(n))
        .flatMap(problems);
    assert.deepEqual(bad, []);
    for (const f of PENDING_GAME_FILES) {
        const there = existsSync(`public/g/${f}`) || existsSync(`public/g/covers/${f}`);
        assert.ok(there, `${f} was renamed: take it off PENDING_GAME_FILES`);
    }
});

test('own games, the sitemap, the season page and sponsor pages link to English addresses', () => {
    const paths = [
        ...ownGames.map((g) => playPath(g.id)),
        ...SITEMAP_PAGES,
        SEASON_PATH,
        ...SPONSOR_EVENTS.map((e) => e.path),
        ...PLANET_THEMES.map((t) => planetImage(t.id)),
    ];
    for (const p of paths) {
        const bad = p.split('/').filter(Boolean).flatMap(problems);
        assert.deepEqual(bad, [], p);
    }
    assert.equal(SEASON_PATH, '/events/christmas-season');
});

test('own games: each stored id has one English address, and every old one redirects', async () => {
    const pairs = OWN_GAME_SLUGS as [string, string][];
    for (const g of ownGames) {
        assert.ok(pairs.some(([id]) => id === g.id) || problems(g.id).length === 0, `${g.id} needs a public slug`);
    }
    const redirects = (await config.redirects!()) as Array<{ source: string; destination: string; permanent: boolean }>;
    for (const [id, slug] of pairs) {
        assert.ok(redirects.some((r) => r.source === `/play/${id}` && r.destination === `/play/${slug}` && r.permanent), id);
    }
});

test('renamed addresses: the old one is gone and redirects permanently to the new one', async () => {
    const redirects = (await config.redirects!()) as Array<{ source: string; destination: string; permanent: boolean }>;
    const find = (source: string) => redirects.find((r) => r.source === source);
    const moved: Array<[string, string]> = [
        ['/events/mua-giang-sinh', '/events/christmas-season'],
        ['/api/story/tet', '/api/story/lunar-new-year'],
        ['/api/three-body/:path*', '/api/orbit-lab/:path*'],
    ];
    for (const [from, to] of moved) assert.equal(find(from)?.destination, to, from);
    for (const r of redirects) if (r.source.startsWith('/api/') || r.source.startsWith('/events/')) assert.equal(r.permanent, true, r.source);
    for (const gone of ['src/app/events/mua-giang-sinh', 'src/app/api/story/tet', 'src/app/api/three-body', 'src/components/three-body']) {
        assert.equal(existsSync(gone), false, `${gone} should have moved`);
    }
    for (const [, to] of [...(MOVED as [string, string][]), ...(MOVED_TREES as [string, string][])]) {
        if (to.startsWith('/api/')) assert.ok(existsSync(`src/app${to}`), to);
    }
    for (const [id, name] of PLANET_IMAGES as [string, string][]) {
        for (const size of [600, 1200]) {
            assert.ok(existsSync(`public/planets/${name}-${size}.webp`), name);
            assert.equal(existsSync(`public/planets/${id}-${size}.webp`), false, `${id}-${size}.webp should have moved`);
            assert.equal(find(`/planets/${id}-${size}.webp`)?.destination, `/planets/${name}-${size}.webp`);
        }
    }
});

test('the checker itself catches Vietnamese, upper case and banned words', () => {
    assert.notDeepEqual(problems('mua-giang-sinh'), []);
    assert.notDeepEqual(problems('co-vua-3d.html'), []);
    assert.notDeepEqual(problems('three-body'), []);
    assert.notDeepEqual(problems('Lunar_New_Year'), []);
    assert.deepEqual(problems('christmas-season'), []);
    assert.deepEqual(problems('chip'), []);
});
