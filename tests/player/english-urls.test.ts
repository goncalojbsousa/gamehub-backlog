/**
 * Every Game9K address is English (skill game9k-english-urls, docs/nghiep-vu/46-duong-dan-tieng-anh.md):
 * route folders in src/app, the files in public/, own games' /play/ addresses, the sitemap and
 * the event pages. A new word must be added to APPROVED below, so a Vietnamese or banned word
 * cannot slip in unnoticed; a word that is not English stays only in EXCEPTIONS, with its reason.
 */
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';
import config, { API_RENAMES, MOVED, MOVED_TREES, OWN_GAME_SLUGS, PLANET_IMAGES } from '../../next.config.mjs';
import { ownGames, playPath } from '../../src/data/own-games';
import { SITEMAP_PAGES } from '../../src/lib/seo/sitemap';
import { SEASON_PATH } from '../../src/lib/love-season/campaign';
import { SPONSOR_EVENTS } from '../../src/lib/sponsors/rules';
import { PLANET_THEMES, planetImage } from '../../src/lib/planet/themes';

/** English words the addresses use today. Add a word here when a new route or file needs it. */
const APPROVED = new Set(
    `panel procedural textures materials allowed points redeem bag ledger bandana helper flag exercise mat piggy bank pal sparrow squirrel s2 s3 coop csp dossier via about empty brand brother dad grandma grandpa law mom nephew niece sister flying fox stage accept admin api arcade astro auth badges birth box briefs builds card cards challenge challenges chapters check checks
    education choices christmas claims contribution copy copyright create cron curation daily deputies docs error event events
    expert experts family feedback finder friends game games gamification gates gifts group growth guess health hearts
    in inbox insights invites join journey json lab launch launchpad leaderboard leave light link list locales log logo
    love lunar me members memory messages mine name new nightly oauth openapi orbit own parents pins planet planets plans
    picks play player playground presence privacy profile proxy push puzzle quality quiz random rank recap register report
    review roadmap rounds rules run search season security seen seo sharer session settings share shelves ship sign sitemap
    sitemaps skills sky soft sponsors stages steam story streaks studio studios submissions submit success support sync system
    talk terms test time guide videos universe update updated updates user verifications visit week withdraw world xml year
    sticker stickers
    apple autumn balls bubble campus cat clouds config core cover default dog dragon duel earth element exoplanets
    fire five globe goat halloween horse icon image jupiter knowledge login mars match math maze meadow mental mercury merge
    metal mid minesweeper monkey moon neptune net night number offline order ox pig placeholder plow pop quick raid
    rat realtime ring rooster saturn shell snake snow spring stack star stars sudoku summer sun tap tiger touch tower
    covers solar ball disc uranus url valentine venus water wide winter wood worker zodiac
    mandarin square capturing gomoku chess ladder opponents chain fold kit board scene knit
    home cheer point sleep think wave garden
    garage items base backpack strap beanie scarf blue boot decal builder hat chute classic paint dish engines filter
    foil frame part goggles headband heat shield helmet hull lamp legs rock nose parka rings shelf sunglasses sunset
    sunshade trophy blossom back build
    inside lid logbook notebook coach voyage microscope firsts station car room map beam broken bay clutter lights orrery pennants radio records telescope window workbench
    moments moment composer open mute mutes reports
    logs reviews stats users has statuses by ids rating status remove initial data delete count ban unban username
    complete current role unlink
    press screenshots desktop phone dark texts release boilerplate
    devlogs notify notices
    courier display text latin vietnamese licenses fonts index
    carbon
    light city
    taxi head top
    engine
    runner sound
    time train facts
    family tree generations
    spot the mistake models view
    zoo
    winter bells river detective father mother sister brother immune team organ tank friend art life pond drop meal rice field lens leaf cell patrol mitosis molecule duo forest reveal grid animal shapes word words news page comments bakery
    pin coast ground fine places gloss played today
    pea garden scene design plan models sprites
    breeder color lab hex gems
    tide
    how far
    robot workshop
    green village
    jam jams entries compute publish votes judges judging preview pairs
    starter kits html5 downloads host style
    nerve path levels
    drill
    heart beat music
    command car blocks computing
    made
    passkeys registration options
    bridge tallest
    spine disc
    two players
    fair slice sheet
    hall songs synth
    english hunt speech voice kitchen classroom market bedroom beach park scenes lines
    idea ideas tag tags tap taps note notes
    webhooks
    passport passports groups
    webhooks contact holdings
    notebook coach saves
    achievements
    mcp token revoke cancel authorize connect connections connector claude authorization server protected resource
    wiki holiday
    marks claim drops code
    plus prices interest
    tv television table arm color normal room gltf loader three lang safe types director lexicon sfx sketch things places verbs viet simple assets js lib min license set qr code clip
    bag ledger bandana helper flag exercise mat piggy bank pal sparrow squirrel s1 s2 s3`.split(/\s+/).filter(Boolean),
);

/** Words or whole segments that are not plain English, each with why it may stay. */
const EXCEPTIONS: Record<string, string> = {
    chip: 'Chip, the mascot: a Game9K brand name, written without its accent (skill game9k-english-urls, rule 4).',
    '9kship': 'Game9K brand name of the group ship.',
    '9kcar': 'Game9K brand name of the car.',
    g: 'Folder of the own games, public/g/: one letter keeps the game addresses short.',
    '.well-known': 'Standard folder of RFC 8615, where Claude looks for the OAuth documents.',
    g9k: 'Game9K brand prefix of own games and of public/g/g9k.js.',
    resend: 'Resend, the mail service that calls /api/webhooks/resend; never shown to a visitor.',
    c: 'Short challenge link /c/<code>: one letter keeps the shared link short.',
    s: 'Short share link /s/<code>.',
    v: 'Internal cached list route /games/v/…, reached by a rewrite of /games?…, never shown in the address bar.',
    exo: 'Exoplanets folder (public/planets/exo/), the usual short form in astronomy.',
    og: 'Open Graph, a web standard name (og-default.jpg).',
    'llms.txt': 'The file name of the llmstxt.org format, for AI search.',
    sw: 'Service worker file name, sw.js.',
    wasm: 'WebAssembly, a web standard name (chess-wasm.js and its chess-engine.wasm, tools/chess-wasm).',
    fx: 'Effects helper public/g/fx.js.',
    bg: 'Background (login-bg.webp).',
    '3d': 'Three-dimensional.',
    game9k: 'The brand name itself, in the press kit file names (public/press/game9k-logo-light.svg…).',
    vi: 'Language code (ISO 639-1) of a press text, public/press/texts/*-vi.txt.',
    en: 'Language code (ISO 639-1) of a press text, public/press/texts/*-en.txt.',
    '2d': 'Two-dimensional (chess-board-2d.js, the flat chess board).',
    // Mã ngôn ngữ ISO 639-1 (chuẩn web, như tiền tố /en, /ja của trang): bảng chữ tải riêng của game tự làm,
    // vd. public/g/chip-courier/locales/ja.js (docs/nghiep-vu/59-chip-giao-hang.md, mục "Đa ngôn ngữ").
    ...Object.fromEntries(
        ['zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'].map((c) => [c, 'ISO 639-1 language code of a game text file (locales/<code>.js).']),
    ),
};

/**
 * Own-game files in public/g/ still named in Vietnamese. Empty since 19/12/2026: renamed by
 * tools/urls/rename-own-game-files.mjs (doc 46), which empties this list when it runs.
 */
const PENDING_GAME_FILES = new Set<string>([]);

/** Never in an address, English or not (docs/quy-tac: story names, gambling, religion, aliens). */
const BANNED = [/three-?body/, /\b3-?body/, /tam-?the/, /trisolar/, /casino/, /gambl/, /\bbet(ting)?\b/, /jackpot/, /\bslot/, /alien/, /\bufo\b/, /church|temple|pagoda/];

const CLEAN = /^[a-z0-9][a-z0-9.-]*$/;

/** File types: the extension is not a word. */
const EXTENSION = /\.(html|js|css|json|png|jpg|webp|svg|ico|txt|xml|map|wasm|glb|mp3|ogg|woff2|zip|tsv)$/;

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
    for (const gone of ['src/app/[lang]/events/mua-giang-sinh', 'src/app/api/story/tet', 'src/app/api/three-body', 'src/components/three-body']) {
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

test('URL-1: the 32 camelCase API routes moved, and each old address is rewritten to the new one', async () => {
    const renames = API_RENAMES as [string, string][];
    assert.equal(renames.length, 32); // 33 until /api/game/by-ids went with the PC/console catalogue (23/12/2026)
    const rewrites = (await config.rewrites!()) as Array<{ source: string; destination: string }>;
    for (const [from, to] of renames) {
        assert.match(from, /^\/api\/[a-z]+\/[a-z]+[A-Z][A-Za-z]*$/, from);
        assert.deepEqual(to.split('/').filter(Boolean).flatMap(problems), [], to);
        assert.equal(to.split('/').slice(0, 3).join('/'), from.split('/').slice(0, 3).join('/'), `${from} keeps its folder`);
        assert.ok(existsSync(`src/app${to}/route.ts`), `${to} has a route`);
        assert.equal(existsSync(`src/app${from}`), false, `${from} should have moved`);
        // A rewrite, not a redirect: a POST keeps its body and the page's cookies on the same request.
        assert.ok(rewrites.some((r) => r.source === from && r.destination === to), `${from} is rewritten to ${to}`);
    }
    assert.equal(new Set(renames.map(([, to]) => to)).size, renames.length, 'two old routes share a new address');
});

test('URL-1: no code in src/ calls an old camelCase API address', () => {
    const old = new RegExp(`(${(API_RENAMES as [string, string][]).map(([from]) => from).join('|')})(?![A-Za-z])`);
    const offenders: string[] = [];
    const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
            const f = path.join(dir, name);
            if (statSync(f).isDirectory()) walk(f);
            else if (/\.(ts|tsx|js|mjs|json)$/.test(name) && old.test(readFileSync(f, 'utf8'))) offenders.push(f);
        }
    };
    walk('src');
    walk('public/g');
    assert.deepEqual(offenders, []);
});

test('the checker itself catches Vietnamese, upper case and banned words', () => {
    assert.notDeepEqual(problems('mua-giang-sinh'), []);
    assert.notDeepEqual(problems('co-vua-3d.html'), []);
    assert.notDeepEqual(problems('three-body'), []);
    assert.notDeepEqual(problems('Lunar_New_Year'), []);
    assert.deepEqual(problems('christmas-season'), []);
    assert.deepEqual(problems('chip'), []);
});
