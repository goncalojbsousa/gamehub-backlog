/**
 * H1 · J3 Trang hành trình, khoảnh khắc thu nạp, chia sẻ, trang chủ
 * (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md; docs/ke-hoach/song-song-h1.md, J3).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
import { STAGES } from '../../src/lib/journey/stages';
import { roadOf, pickMoment, nextStageId, wordCount, homeCardVisible, stampDate, type MomentOut } from '../../src/components/journey/hub/model';
import { journeyCopy, shipLabel, JOURNEY_MOTTO } from '../../src/lib/share/journey';
import { SHARE_KINDS } from '../../src/lib/share/server';
import { shareTarget } from '../../src/lib/share/meta';

const root = path.resolve(__dirname, '../..');
const read = (p: string) => readFileSync(path.join(root, p), 'utf8');
const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

/** "key": value pairs of a catalogue file, read as text (no module side effects). */
function catalogue(code: string): Map<string, string> {
    const lines = read(`src/constants/i18n/${code}.ts`).split('\n');
    const out = new Map<string, string>();
    for (let i = 0; i < lines.length - 1; i++) {
        const k = lines[i].match(/^ {4}"([^"]+)":$/);
        if (k) out.set(k[1], JSON.parse(lines[i + 1].trim().replace(/,$/, '')));
    }
    return out;
}

test('road: done, current, waiting and later stops in the fixed order', () => {
    const stamps = [
        { id: 11, stage: 1, completedAt: '2027-01-10T03:00:00Z' },
        { id: 12, stage: 2, completedAt: '2027-02-01T03:00:00Z' },
    ];
    const road = roadOf({ current: 3, waiting: true, stamps });
    assert.deepEqual(road.map((s) => s.id), STAGES.map((s) => s.id));
    assert.deepEqual(road.slice(0, 4).map((s) => s.state), ['done', 'done', 'waiting', 'later']);
    assert.equal(road[1].completedAt, '2027-02-01T03:00:00Z');
    assert.equal(roadOf({ current: 1, waiting: false, stamps: [] })[0].state, 'current');
    assert.ok(roadOf({ current: null, waiting: false, stamps: STAGES.map((s) => ({ id: s.n, stage: s.n, completedAt: '2027-12-01T00:00:00Z' })) }).every((s) => s.state === 'done'));
});

test('moment: the newest stage plays when several completed at once', () => {
    const m = (stage: number): MomentOut => ({ id: 100 + stage, stage, completedAt: '2027-03-01T00:00:00Z', order: 3 });
    assert.equal(pickMoment([]), null);
    assert.equal(pickMoment([m(2), m(3), m(1)])?.stage, 3);
    assert.equal(nextStageId(2), 'mars');
    assert.equal(nextStageId(10), null);
});

test('home card: nothing for a ship that has not moved', () => {
    assert.equal(homeCardVisible(null), false);
    assert.equal(homeCardVisible({ xp: 0, done: 0 }), false);
    assert.equal(homeCardVisible({ xp: 15, done: 0 }), true);
});

test('stamp dates are Vietnam days', () => {
    assert.equal(stampDate('2027-01-31T20:00:00Z'), '01/02/2027');
});

test('every J3 key is in all 12 catalogues, right under the J3 line, with the same placeholders', () => {
    const vi = catalogue('vi');
    const keys = [...vi.keys()].filter((k) => k.startsWith('j3.'));
    assert.ok(keys.length >= 70);
    for (const code of LOCALES) {
        const cat = catalogue(code);
        const text = read(`src/constants/i18n/${code}.ts`);
        const marker = text.indexOf('── J3 Trang hành trình');
        const next = text.indexOf('── J4 Bản đồ 9K');
        for (const k of keys) {
            assert.ok(cat.has(k), `${code} lacks ${k}`);
            const at = text.indexOf(`    "${k}":`);
            assert.ok(at > marker && at < next, `${code}: ${k} outside the J3 block`);
            const ph = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((x) => x[1]).sort().join(',');
            assert.equal(ph(cat.get(k)!), ph(vi.get(k)!), `${code} ${k} placeholders`);
            if (code !== 'vi' && k.startsWith('j3.chip.')) assert.notEqual(cat.get(k), vi.get(k), `${code} ${k} untranslated`);
        }
    }
});

test("Chip: one line a stage, at most 20 words, no quiz", () => {
    const vi = catalogue('vi');
    for (const s of STAGES) {
        const line = vi.get(`j3.chip.${s.id}`);
        assert.ok(line, s.id);
        assert.ok(wordCount(line) <= 20, `${s.id}: ${wordCount(line)} words`);
        assert.doesNotMatch(line, /\?/, `${s.id} asks a question`);
    }
});

test('share card: a family is never named, a friend group is, a player shows only a username', () => {
    const fam = journeyCopy({ kind: 'GROUP', family: true, name: 'Nhà Bống' }, 2);
    assert.equal(fam.title, 'Một gia đình đã khám phá xong Mặt Trăng · chặng 2/10');
    assert.doesNotMatch(JSON.stringify(fam), /Bống/);
    assert.equal(journeyCopy({ kind: 'GROUP', family: false, name: 'Lớp 10A' }, 2).title, 'Nhóm Lớp 10A đã khám phá xong Mặt Trăng · chặng 2/10');
    assert.equal(journeyCopy({ kind: 'GROUP', family: false, name: null }, 1).headline, 'Một nhóm bạn đã khám phá xong Trái Đất');
    assert.equal(shipLabel({ kind: 'PLAYER', family: false, name: null }), 'Bạn của bạn');
    assert.equal(shipLabel({ kind: 'PLAYER', family: false, name: 'bong99' }), 'bong99');
    assert.match(journeyCopy({ kind: 'PLAYER', family: false, name: null }, 1).description, new RegExp(JOURNEY_MOTTO));
    assert.ok((SHARE_KINDS as readonly string[]).includes('JOURNEY'));
    assert.equal(shareTarget({ kind: 'JOURNEY', code: 'abcdefgh', gameSlug: null }), '/journey');
});

test('one migration for J3: moments seen, JOURNEY share links', () => {
    const sql = read('prisma/migrations/20261230090000_journey_hub/migration.sql');
    assert.match(sql, /CREATE TABLE "JourneyMomentSeen"/);
    assert.match(sql, /'JOURNEY'\)\)/);
    assert.match(sql, /ENABLE ROW LEVEL SECURITY/);
});

test('group page: journey hub instead of coordinates and theme; the moment never on a game page', () => {
    const view = read('src/app/[lang]/friends/[id]/group-view.tsx');
    assert.doesNotMatch(view, /CoordChips|SignLine|posText|planet\.theme\b/);
    // One progress system: the stage, not the old weekly level.
    assert.doesNotMatch(view, /'s1\.level'|'s1\.goalLeft'|'s1\.goalDone'|'s1\.decorNone'/);
    assert.match(view, /'j3\.hub\.stageOf'/);
    // H3 is the one full-screen celebration: no level-up screen, a reached weekly goal is one line.
    assert.doesNotMatch(view, /<LevelUp|group\/level-up/);
    assert.match(view, /t\('j3\.week\.done'\)/);
    assert.doesNotMatch(read('src/components/home/group-strip.tsx'), /g\.pos|coordsAria/);
    assert.doesNotMatch(read('src/app/[lang]/friends/friends-view.tsx'), /'s1\.level'/);
    assert.match(view, /<JourneyPanel /);
    assert.match(view, /<MomentHost /);
    for (const dir of ['src/app/[lang]/play', 'src/app/[lang]/game', 'src/components/play']) {
        const out = execSync(`grep -rl "MomentHost\\|JourneyMoment" ${path.join(root, dir)} || true`).toString().trim();
        assert.equal(out, '', `${dir} mounts the moment`);
    }
    // Links to J2's pages, not their code.
    const panel = read('src/components/journey/hub/journey-panel.tsx');
    assert.match(panel, /\$\{base\}\/journey\/system/);
    assert.match(panel, /\$\{base\}\/journey\/\$\{id\}/);
});

test('home: one card, loaded after the page is up, below the first screen of games', () => {
    const home = read('src/app/[lang]/home.tsx');
    assert.equal(home.match(/<JourneyHomeCardLoader \/>/g)?.length, 1);
    assert.ok(home.indexOf('<JourneyHomeCardLoader />') > home.indexOf('<FeaturedMosaic'));
    const loader = read('src/components/journey/hub/home-card-loader.tsx');
    assert.match(loader, /dynamic\(\(\) => import\('\.\/home-card'\)/);
    assert.match(loader, /requestIdleCallback/);
});
