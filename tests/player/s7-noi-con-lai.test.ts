/** S7 · Nối còn lại (docs/nghiep-vu/20-noi-con-lai-v5.md): studio expert view, planet reports, group badges, /parents line. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { briefForStudio, changesNote, decisionRows } from '../../src/lib/studio/expert';
import { groupReports, mapOffSchema, MAP_OFF_BY } from '../../src/app/[lang]/admin/planets/data';
import { badgeItems, STORY_BADGE_KEYS } from '../../src/app/[lang]/gamification/group-badges/data';
import { catalogueLine, MIN_VERIFIED_TO_SAY, verifiedSentence } from '../../src/app/[lang]/(legal)/parents/verified-line';
import vi from '../../src/constants/i18n/vi';

const code = (file: string) => readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const LANGS = ['ar', 'en', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'vi', 'zh'];
const S7_KEYS = ['s7.badges.title', 's7.badges.planet', 's7.badges.planetPublic', 's7.admin.planetsTab'];

// ── 1 · studio ─────────────────────────────────────────────────────────────

const brief = {
    id: 'b1',
    code: 'G9-DB-2027-001',
    title: 'Cầu Vượt Sao',
    major: 1,
    minor: 2,
    status: 'LOCKED',
    audience: '8–14 tuổi',
    minDevice: 'Android tầm trung',
    verbs: ['steer'],
    loopSeconds: 75,
    loopText: 'Lái tàu qua dải sao.',
    extraKills: ['Có chat'],
    d1Pct: 30,
    d7Pct: 12,
    lockedAt: new Date('2027-01-05T03:00:00Z'),
    requirements: [
        { code: 'G9-SAFE-001', text: 'Không chat', retiredAt: null },
        { code: 'G9-GAME-002', text: 'Bỏ rồi', retiredAt: new Date('2027-01-04T00:00:00Z') },
        { code: 'G9-GAME-001', text: 'Hiểu sau một lần xem', retiredAt: null },
    ],
};

test('a studio reads only locked briefs, without retired requirements, sorted by code', () => {
    const b = briefForStudio(brief)!;
    assert.equal(b.version, '1.2');
    assert.deepEqual(b.requirements.map((r) => r.code), ['G9-GAME-001', 'G9-SAFE-001']);
    assert.deepEqual(b.kills.at(-1), { key: null, text: 'Có chat' });
    assert.equal(b.kills.filter((k) => k.key).length, 4);
    assert.equal(briefForStudio({ ...brief, status: 'DRAFT' }), null);
    assert.equal(briefForStudio({ ...brief, status: 'CANCELLED' }), null);
    // Nothing that names a person.
    for (const k of ['authorId', 'owner', 'createdById', 'decidedById']) assert.ok(!JSON.stringify(b).includes(k), k);
});

test('soft-launch rows: only metrics with a number, pass against the threshold (load time is a ceiling)', () => {
    const rows = decisionRows(
        { crashFreePct: null, loadSec: 4.2, firstRoundPct: 80, likePct: null, d1Pct: 31, d7Pct: null, playMin: 2.1, over3Pct: 28 },
        { crashFreePct: 99, loadSec: 5, firstRoundPct: 85, likePct: 80, d1Pct: 30, d7Pct: 12, playMin: 3, over3Pct: 25 },
    );
    // Play time: 2.1 min is short, but 28% of plays over 3 minutes carries the pair.
    assert.deepEqual(rows.map((r) => [r.key, r.pass]), [['loadSec', true], ['firstRoundPct', false], ['d1Pct', true], ['playMin', true], ['over3Pct', true]]);
});

test('"changes needed" note: newest form only, only while it asks for changes', () => {
    const at = new Date('2027-01-10T00:00:00Z');
    assert.deepEqual(changesNote({ status: 'CHANGES', note: '  Nút nhỏ quá  ', buildVersion: '1.0.3', updatedAt: at }), { buildVersion: '1.0.3', note: 'Nút nhỏ quá', updatedAt: at.toISOString() });
    assert.equal(changesNote({ status: 'VERIFIED', note: 'cũ', buildVersion: '1.0.4', updatedAt: at }), null);
    assert.equal(changesNote({ status: 'SUPERSEDED', note: 'cũ', buildVersion: '1.0.4', updatedAt: at }), null);
    assert.equal(changesNote({ status: 'CHANGES', note: '   ', buildVersion: '1.0.4', updatedAt: at }), null);
    assert.equal(changesNote(null), null);
});

test('studio expert reads: members only, read only, no names of experts', () => {
    const lib = code('src/lib/studio/expert.ts');
    // Selects never reach people: no author, creator, decider, signatures or requirement owner.
    assert.doesNotMatch(lib, /authorId|createdById|decidedById|signatures|owner:/);
    assert.doesNotMatch(lib, /\.(create|update|upsert|delete)\w*\(/);
    assert.match(lib, /status: 'LOCKED'/);
    assert.match(lib, /latestSoftLaunchDecision/);
    // Only studiosOf (membership-filtered) feeds it, behind requireStudioUser.
    assert.match(code('src/lib/studio/server.ts'), /studioExpert\(studio\.id/);
    assert.match(code('src/app/api/studio/route.ts'), /requireStudioUser\(\)[\s\S]*studiosOf\(user\.id\)/);
    const ui = code('src/app/[lang]/studio/studio-expert.tsx');
    assert.doesNotMatch(ui, /<input|<textarea|<select|onSubmit|method:/);
});

// ── 2 · admin planet reports ─────────────────────────────────────────────────

const g = (id: string, over: Partial<{ onMap: boolean; posX: number | null }> = {}) => ({
    id,
    name: `Nhóm ${id}`,
    kind: 'FRIENDS',
    planetLevel: 3,
    onMap: true,
    posX: 12,
    posY: -40,
    posZ: 9,
    ...over,
});

test('reports group by planet, newest report first, counted by reason', () => {
    const d = (s: string) => new Date(`2027-01-${s}T00:00:00Z`);
    const list = groupReports(
        [
            { groupId: 'a', reason: 'NAME', createdAt: d('03') },
            { groupId: 'b', reason: 'SCAM', createdAt: d('05') },
            { groupId: 'a', reason: 'NAME', createdAt: d('01') },
            { groupId: 'a', reason: 'ADULT', createdAt: d('02') },
            { groupId: 'gone', reason: 'OTHER', createdAt: d('09') },
            { groupId: 'b', reason: '???', createdAt: d('04') },
        ],
        [g('a'), g('b', { onMap: false, posX: null })],
    );
    assert.deepEqual(list.map((p) => p.groupId), ['b', 'a']);
    const a = list[1];
    assert.equal(a.total, 3);
    assert.deepEqual(a.byReason, { NAME: 2, SCAM: 0, ADULT: 1, OTHER: 0 });
    assert.deepEqual(a.pos, [12, -40, 9]);
    assert.equal(a.first, d('01').toISOString());
    assert.equal(a.last, d('03').toISOString());
    assert.equal(list[0].pos, null);
    assert.equal(list[0].onMap, false);
    assert.equal(list[0].byReason.OTHER, 1);
    // No reporter in the view.
    assert.ok(!JSON.stringify(list).includes('playerId'));
    assert.equal(groupReports([{ groupId: 'a', reason: 'NAME', createdAt: d('01') }, { groupId: 'b', reason: 'NAME', createdAt: d('02') }], [g('a'), g('b')], 1).length, 1);
});

test('map off: admin only, uuid, logged once as Game9K', () => {
    assert.ok(mapOffSchema.safeParse({ groupId: '6f1c1b1e-0000-4000-8000-000000000001', action: 'map_off' }).success);
    assert.ok(!mapOffSchema.safeParse({ groupId: 'x', action: 'map_off' }).success);
    assert.ok(!mapOffSchema.safeParse({ groupId: '6f1c1b1e-0000-4000-8000-000000000001', action: 'map_on' }).success);
    assert.ok(!mapOffSchema.safeParse({ groupId: '6f1c1b1e-0000-4000-8000-000000000001', action: 'map_off', onMap: true }).success);
    assert.equal(MAP_OFF_BY, 'Game9K');
    const data = code('src/app/[lang]/admin/planets/data.ts');
    assert.match(data, /FOR UPDATE/);
    assert.match(data, /if \(!rows\[0\]\.onMap\) return \{ ok: true, changed: false \}/);
    assert.match(data, /action: 'MAP_OFF'/);
    assert.match(data, /playerId: null/);
    const route = code('src/app/api/admin/planets/route.ts');
    assert.equal((route.match(/await requireAdmin\(\)/g) ?? []).length, 2);
    const page = code('src/app/[lang]/admin/planets/page.tsx');
    assert.match(page, /role !== 'ADMIN'\) redirect/);
    // Exactly one S7 link in the admin tab bar, next to S4's.
    const dash = readFileSync('src/components/admin/admin-dashboard.tsx', 'utf8');
    assert.equal((dash.match(/href="\/admin\/planets"/g) ?? []).length, 1);
    assert.ok(dash.indexOf('href="/admin/expert"') < dash.indexOf('href="/admin/planets"'));
});

// ── 3 · badges ─────────────────────────────────────────────────────────────

test('badges: story badges with a name, planets level 2+, names only on the own page', () => {
    const planets = [
        { groupName: 'Lớp 7A Trường X', level: 4 },
        { groupName: 'Hội cờ', level: 2 },
        { groupName: 'Mới', level: 1 },
    ];
    const story = [
        { badge: 'tet2027_group', earnedAt: '2027-02-10T00:00:00.000Z' },
        { badge: 'unknown_badge', earnedAt: '2027-02-11T00:00:00.000Z' },
    ];
    const own = badgeItems(planets, story, 'own');
    assert.deepEqual(own[0], { kind: 'story', badge: 'tet2027_group', key: 'story.tet.badge', earnedAt: '2027-02-10T00:00:00.000Z' });
    assert.deepEqual(own.slice(1), [
        { kind: 'planet', level: 4, name: 'Lớp 7A Trường X' },
        { kind: 'planet', level: 2, name: 'Hội cờ' },
    ]);
    const pub = badgeItems(planets, story, 'public');
    assert.ok(pub.every((b) => b.kind !== 'planet' || b.name === null));
    assert.ok(!JSON.stringify(pub).includes('Trường'));
    assert.equal(badgeItems([], [], 'own').length, 0);
    for (const key of Object.values(STORY_BADGE_KEYS)) assert.ok(key in vi, key);
});

test('public profile: badges only when the profile is public, read with the public mode', () => {
    const page = code('src/app/[lang]/user/[username]/page.tsx');
    assert.match(page, /userData\.isProfilePublic \? loadGroupBadges\(userData\.id, "public"\)/);
    assert.match(page, /groupBadges=\{userData\.isProfilePublic \? groupBadges : null\}/);
    assert.doesNotMatch(page, /loadGroupBadges\([^)]*'own'|loadGroupBadges\([^)]*"own"/);
    assert.match(code('src/app/[lang]/user/[username]/profile.tsx'), /isProfilePublic && groupBadges\?\.length/);
    const route = code('src/app/[lang]/gamification/group-badges/route.ts');
    assert.match(route, /status: 401/);
    assert.match(route, /private, no-store/);
    // /gamification stays prebuilt: the page itself reads no session.
    assert.doesNotMatch(code('src/app/[lang]/gamification/page.tsx'), /auth\(|cookies\(|headers\(/);
});

// ── 4 · /parents ───────────────────────────────────────────────────────────

test('/parents keeps the plain sentence under 10 verified games', () => {
    const line = 'Kho chỉ có khoảng 300 game, chọn từ hơn 20.000 game của nhà phát hành theo điểm người chơi chấm, rồi xem lại tên, mô tả và bìa từng game. Chúng tôi chưa chơi hết từng game.';
    for (const n of [0, 1, MIN_VERIFIED_TO_SAY - 1, Number.NaN, -3]) assert.equal(catalogueLine(line, 'vi', n), line);
    const ten = catalogueLine(line, 'vi', 10);
    assert.ok(ten.startsWith('Kho chỉ có khoảng 300 game'));
    assert.match(ten, /10 game đã được tiến sĩ chuyên môn chơi thử và ký xác nhận/);
    assert.match(verifiedSentence('en', 1234), /^1,234 games /);
    assert.equal(catalogueLine('Không có cờ bạc.', 'vi', 50), 'Không có cờ bạc.');
    // The page counts from S4's cached list and stays static.
    const page = code('src/app/[lang]/(legal)/parents/page.tsx');
    assert.match(page, /expertVerifiedSlugs\(\)/);
    assert.match(page, /export const revalidate = 600/);
    // The view's sentences still end with the plain sentence the swap looks for.
    const view = readFileSync('src/app/[lang]/(legal)/parents/parents-view.tsx', 'utf8');
    assert.ok(view.includes('Chúng tôi chưa chơi hết từng game.\''));
    assert.ok(view.includes('We have not played every game to the end.\''));
});

// ── i18n ───────────────────────────────────────────────────────────────────

test('S7 keys sit under the S7 marker, just before the end, in all 12 languages', () => {
    for (const l of LANGS) {
        const src = readFileSync(`src/constants/i18n/${l}.ts`, 'utf8');
        const marker = src.indexOf('// ── S7 Nối còn lại: thêm khoá của S7 ngay dưới dòng này ──');
        assert.ok(marker > 0, l);
        const tail = src.slice(marker, src.lastIndexOf('\n};'));
        for (const k of S7_KEYS) assert.ok(tail.includes(`"${k}":`), `${l} ${k}`);
        const planet = tail.slice(tail.indexOf('"s7.badges.planet":'), tail.indexOf('"s7.badges.planetPublic":'));
        assert.ok(planet.includes('{name}') && planet.includes('{level}'), l);
    }
});
