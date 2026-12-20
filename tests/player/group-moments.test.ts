/**
 * Khoảnh khắc Game9K (docs/nghiep-vu/48-khoanh-khac-nhom.md): the rules that are not in the
 * database. The database rules (seen once, 24 hours, limits, RLS) are in
 * tools/db-test/group_moments.test.sql.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { cleanScene, hasScene, MOMENT_NOTES, CHIP_POSES, chipPoseSrc } from '../../src/lib/moments/shared';

const ROOT = path.resolve(__dirname, '../..');
const LOCALES = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];

async function catalogue(code: string): Promise<Record<string, string>> {
    const mod = (await import(`../../src/constants/i18n/${code}`)) as { default: Record<string, string> | { default: Record<string, string> } };
    const d = mod.default as Record<string, unknown>;
    return (typeof d.default === 'object' ? d.default : d) as Record<string, string>;
}

test('every moment string exists in all 12 languages', async () => {
    const vi = await catalogue('vi');
    const keys = Object.keys(vi).filter((k) => k.startsWith('moment.'));
    assert.ok(keys.length > 60, `found ${keys.length} moment strings`);
    for (const code of LOCALES) {
        const c = await catalogue(code);
        const missing = keys.filter((k) => typeof c[k] !== 'string' || !c[k].trim());
        assert.deepEqual(missing, [], `${code} is missing moment strings`);
    }
});

test('no pressure, no promises the web cannot keep (K-3, doc 48 §6.3)', async () => {
    const banned = [
        /sắp mất/i, /chỉ còn/i, /đừng bỏ lỡ/i, /nhanh lên/i, /chưa xem/i, /giữ chuỗi/i, /chuỗi ngày/i,
        /không chụp/i, /tuyệt đối/i, /riêng tư hoàn toàn/i,
        /hurry/i, /don't miss/i, /only \d+ left/i, /about to (lose|expire)/i, /streak/i, /screenshot/i, /forever private/i,
    ];
    for (const code of ['vi', 'en']) {
        const c = await catalogue(code);
        for (const [k, v] of Object.entries(c)) {
            if (!k.startsWith('moment.')) continue;
            for (const re of banned) assert.ok(!re.test(v), `${code} ${k} says "${v}" (${re})`);
        }
    }
    // The one rule line says exactly what the feature does, nothing more.
    assert.equal((await catalogue('vi'))['moment.rule'], 'Mỗi người xem được 1 lần. Tự xoá sau 24 giờ.');
});

test('the mascot is written "Chip" in every language', async () => {
    for (const code of LOCALES) {
        const c = await catalogue(code);
        assert.match(c['moment.kind.CHEER'], /\bChip\b/, `${code} moment.kind.CHEER`);
    }
});

test('the feature name is "Khoảnh khắc Game9K", with Game9K kept in every language', async () => {
    assert.equal((await catalogue('vi'))['moment.name'], 'Khoảnh khắc Game9K');
    for (const code of LOCALES) assert.match((await catalogue(code))['moment.name'], /Game9K/, code);
});

test('ready-made lines only, and every Chip pose has its picture', () => {
    assert.deepEqual([...MOMENT_NOTES], ['BEAT', 'TOGETHER', 'FUN', 'PROUD', 'RELAX']);
    for (const pose of CHIP_POSES) assert.ok(existsSync(path.join(ROOT, 'public', chipPoseSrc(pose))), pose);
    // The migration allows exactly the same lines and poses.
    const sql = readFileSync(path.join(ROOT, 'prisma/migrations/20270118090000_group_moments/migration.sql'), 'utf8');
    assert.match(sql, /"note" IN \('BEAT', 'TOGETHER', 'FUN', 'PROUD', 'RELAX'\)/);
    assert.match(sql, /"chipPose" IN \('cheer', 'wave', 'point', 'think'\)/);
});

test('scenes: only known games, only the right shape, never more than 2 kB', () => {
    assert.ok(hasScene('g9k-2048') && hasScene('g9k-co-caro'));
    assert.equal(hasScene('some-portal-game'), false);
    const g = [2, 4, 0, 0, 8, 16, 32, 0, 0, 0, 0, 0, 2048, 0, 0, 2];
    assert.deepEqual(cleanScene('g9k-2048', { g, extra: 'x' }), { g });
    assert.equal(cleanScene('g9k-2048', { g: g.slice(1) }), null);
    assert.equal(cleanScene('g9k-2048', { g: [...g.slice(1), 3] }), null, 'not a power of two');
    assert.equal(cleanScene('g9k-2048', { g: [...g.slice(1), '<img>'] }), null);
    assert.equal(cleanScene('other', { g }), null);
    const b = '.'.repeat(9 * 12 - 3) + 'xox';
    assert.deepEqual(cleanScene('g9k-co-caro', { c: 9, r: 12, b, w: [1, 2] }), { c: 9, r: 12, b, w: [1, 2] });
    assert.equal(cleanScene('g9k-co-caro', { c: 9, r: 12, b: b + '.' }), null);
    assert.equal(cleanScene('g9k-co-caro', { c: 9, r: 12, b: b.replace('x', '<') }), null);
    assert.equal(cleanScene('g9k-co-caro', { c: 30, r: 30, b: '.'.repeat(900) }), null);
    assert.equal(cleanScene('g9k-co-caro', { c: 9, r: 12, b, w: [999] }), null);
});

test('g9k.js hands the last round over as data through G9K.scene / G9K.moment', () => {
    const src = readFileSync(path.join(ROOT, 'public/g/g9k.js'), 'utf8');
    const window: Record<string, unknown> = { location: { href: 'https://game9k.com/g/merge-2048.html' }, parent: null, addEventListener() {} };
    (window as { parent: unknown }).parent = window;
    vm.runInNewContext(src, { window, document: { currentScript: null, readyState: 'complete', addEventListener() {} }, console, setTimeout, URL });
    const G9K = window.G9K as { scene: (fn: unknown) => void; moment: () => unknown };
    assert.equal(G9K.moment(), null, 'nothing before a game registers');
    G9K.scene(() => ({ g: [2] }));
    assert.deepEqual(G9K.moment(), { g: [2] });
    G9K.scene(() => {
        throw new Error('broken game');
    });
    assert.equal(G9K.moment(), null, 'a failing game gives no scene, never an error');
    for (const f of ['merge-2048.js', 'gomoku.js']) assert.match(readFileSync(path.join(ROOT, 'public/g', f), 'utf8'), /G9K\.scene\(function/, f);
});

// ─── Never on the home page (doc 48 §7.1: the home page is at 184/190 kB) ──────────

function resolve(from: string, spec: string): string | null {
    let base: string;
    if (spec.startsWith('@/')) base = path.join(ROOT, spec.slice(2));
    else if (spec.startsWith('.')) base = path.resolve(path.dirname(from), spec);
    else return null;
    for (const c of [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')]) {
        if (existsSync(c) && statSync(c).isFile()) return c;
    }
    return null;
}

/** Every import, static or dynamic, type-only ones left out. */
function imports(file: string): string[] {
    const source = readFileSync(file, 'utf8');
    const out: string[] = [];
    for (const m of source.matchAll(/^\s*(?:import|export)\s+(?!type\s)(?:[\s\S]*?\sfrom\s+)?['"]([^'"]+)['"]/gm)) out.push(m[1]);
    for (const m of source.matchAll(/import\(\s*['"]([^'"]+)['"]\s*\)/g)) out.push(m[1]);
    return out;
}

test('the home page never loads any moment code, not even lazily', () => {
    const starts = ['src/app/[lang]/page.tsx', 'src/app/[lang]/home.tsx', 'src/app/[lang]/layout.tsx'].map((f) => path.join(ROOT, f));
    const seen = new Set<string>(starts);
    const queue = [...starts];
    while (queue.length) {
        const file = queue.shift()!;
        for (const spec of imports(file)) {
            const next = resolve(file, spec);
            if (next && !seen.has(next)) {
                seen.add(next);
                queue.push(next);
            }
        }
    }
    const reached = [...seen].map((f) => path.relative(ROOT, f)).filter((f) => f.includes('/moments/'));
    assert.deepEqual(reached, []);
    assert.ok(readdirSync(path.join(ROOT, 'src/components/moments')).length >= 4);
});

test('the play page loads the send sheet only through a dynamic import', () => {
    const src = readFileSync(path.join(ROOT, 'src/app/[lang]/play/[id]/play-game-frame.tsx'), 'utf8');
    assert.match(src, /dynamic\(\(\) => import\('@\/src\/components\/moments\/moment-sheet'\)/);
    assert.doesNotMatch(src, /^import .*components\/moments/m);
});
