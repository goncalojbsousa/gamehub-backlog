/**
 * Rà soát studio, gây quỹ, launchpad (docs/nghiep-vu/53-ra-soat-studio-gay-quy-launchpad.md):
 * the fixes of that review stay in place.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { approvalProblems, isAnimatedLogo, redFlags, sniffLogo } from '../../src/lib/sponsors/rules';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const fnBody = (src: string, name: string) => {
    const at = src.indexOf(`export async function ${name}(`);
    assert.ok(at >= 0, `${name} not found`);
    const next = src.indexOf('\nexport ', at + 10);
    return src.slice(at, next < 0 ? undefined : next);
};

test('sponsor names of excluded industries are flagged even when glued to numbers or written as a brand', () => {
    for (const bad of ['Bet365', 'https://www.bet365.com/vn', '188BET', 'W88', 'Fun88', '1xBet', 'Vietlott', 'Binance', 'OKX', 'Heineken', 'Bia Sài Gòn', 'FE Credit', 'Home Credit', 'Kredivo', 'https://fecredit.com.vn'])
        assert.ok(redFlags(bad).length > 0, bad);
    for (const fine of ['Váy Xinh', 'Nhà sách Bìa Cứng', 'Cuộc thi vẽ thiếu nhi', 'Windows', 'Betty Bakery', 'Shop 88', 'Phở 24', 'Nhạc Ai Đó', 'Cảm ơn các bạn nhỏ!'])
        assert.deepEqual(redFlags(fine), [], fine);
});

test('a sponsor from "another industry" needs a review note saying which one', () => {
    const row = { name: 'Nhà sách Sao Mai', thanks: 'Chúc mùa lễ vui!', url: null };
    assert.deepEqual(approvalProblems({ ...row, industry: 'BOOKS_TOYS' }, true), []);
    assert.equal(approvalProblems({ ...row, industry: 'OTHER', reviewNote: '' }, true).length, 1);
    assert.equal(approvalProblems({ ...row, industry: 'OTHER', reviewNote: 'ngắn' }, true).length, 1);
    assert.deepEqual(approvalProblems({ ...row, industry: 'OTHER', reviewNote: 'Xưởng gốm thủ công địa phương' }, true), []);
});

test('animated logos (APNG, animated WebP) are refused; still ones pass', () => {
    const chunk = (name: string, data: number[] = []) => {
        const len = data.length;
        return [(len >>> 24) & 255, (len >>> 16) & 255, (len >>> 8) & 255, len & 255, ...[...name].map((c) => c.charCodeAt(0)), ...data, 0, 0, 0, 0];
    };
    const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    const png = new Uint8Array([...sig, ...chunk('IHDR', new Array(13).fill(0)), ...chunk('IDAT', [1, 2]), ...chunk('IEND')]);
    const apng = new Uint8Array([...sig, ...chunk('IHDR', new Array(13).fill(0)), ...chunk('acTL', new Array(8).fill(0)), ...chunk('IDAT', [1, 2]), ...chunk('IEND')]);
    assert.equal(sniffLogo(png), 'image/png');
    assert.equal(isAnimatedLogo(png), false);
    assert.equal(isAnimatedLogo(apng), true);

    const le = (n: number) => [n & 255, (n >>> 8) & 255, (n >>> 16) & 255, (n >>> 24) & 255];
    const webp = (chunks: number[]) => new Uint8Array([...'RIFF'].map((c) => c.charCodeAt(0)).concat(le(4 + chunks.length), [...'WEBP'].map((c) => c.charCodeAt(0)), chunks));
    const vp8x = (flags: number) => [...'VP8X'].map((c) => c.charCodeAt(0)).concat(le(10), [flags, 0, 0, 0, 0, 0, 0, 0, 0, 0]);
    const vp8 = [...'VP8 '].map((c) => c.charCodeAt(0)).concat(le(2), [0, 0]);
    assert.equal(isAnimatedLogo(webp(vp8)), false);
    assert.equal(isAnimatedLogo(webp([...vp8x(0), ...vp8])), false);
    assert.equal(isAnimatedLogo(webp([...vp8x(0x02), ...vp8])), true);
    assert.equal(isAnimatedLogo(new Uint8Array([0xff, 0xd8, 0xff, 0xe0])), false);
    assert.ok(read('src/lib/sponsors/admin.ts').includes('isAnimatedLogo(data)'));
});

test('the expert desk: only admins or F1 drop signatures, and nobody acts on their own studio\'s game', () => {
    const src = read('src/lib/expert/server.ts');
    const ask = fnBody(src, 'askChanges');
    assert.ok(ask.includes('v.isAdmin || isF1(v)'), 'askChanges lets any expert drop every signature');
    assert.ok(ask.indexOf('hasConflict') > 0 && ask.indexOf('hasConflict') < ask.indexOf('deleteMany'), 'askChanges skips the conflict check');
    const gate = fnBody(src, 'gateAction');
    const conflict = gate.indexOf('hasConflict');
    assert.ok(conflict > 0, 'gateAction has no conflict check');
    for (const step of ["a.action === 'evidence'", "a.action === 'mark'", 'const side'])
        assert.ok(conflict < gate.indexOf(step), `the conflict check comes after ${step}`);
    assert.match(read('src/lib/expert/auth.ts'), /user\.isBanned\) return null/);
});

test('studio errors say what happened, in context', () => {
    const shared = read('src/app/[lang]/studio/studio-shared.tsx');
    for (const [code, key] of [['withdraw_locked', 'studio.err.withdrawLocked'], ['claim_locked', 'studio.err.claimLocked'], ['Unauthorized', 'studio.err.session'], ['Forbidden', 'studio.err.forbidden'], ["'Not found'", 'studio.err.missing']])
        assert.ok(shared.includes(code) && shared.includes(key), `${code} → ${key}`);
    assert.ok(read('src/app/api/studio/submissions/[id]/withdraw/route.ts').includes("'withdraw_locked'"));
    assert.ok(!read('src/app/api/studio/submissions/[id]/withdraw/route.ts').includes("'locked'"));
    assert.ok(read('src/app/api/studio/claims/[id]/route.ts').includes("'claim_locked'"));
    const thread = read('src/components/studio/submission-thread.tsx');
    assert.ok(thread.includes('res.status === 409) return setError(c.threadClosed)'), 'every error still reads "the game was withdrawn"');
    const vi = read('src/constants/i18n/vi.ts');
    for (const loc of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const file = read(`src/constants/i18n/${loc}.ts`);
        for (const k of ['studio.err.withdrawLocked', 'studio.err.claimLocked', 'studio.err.session', 'studio.err.forbidden', 'studio.err.message', 'studio.err.suspended', 'stq.staleState', 'stq.confirmApprove', 'stq.confirmReject'])
            assert.ok(file.includes(`"${k}"`), `${loc} misses ${k}`);
    }
    assert.ok(vi.length > 0);
});

test('studio API guards: the waiting cap on resubmits, code guessing, paused studios, message quota', () => {
    const resubmit = read('src/app/api/studio/submissions/[id]/route.ts');
    const put = resubmit.slice(resubmit.indexOf('export async function PUT'));
    assert.ok(put.includes('MAX_WAITING') && put.indexOf('MAX_WAITING') < put.indexOf('checkGame'), 'a resubmit skips the 5-waiting cap');
    for (const p of ['src/app/api/studio/join/route.ts', 'src/app/api/studio/route.ts']) {
        const post = read(p).slice(read(p).indexOf('export async function POST'));
        assert.ok(post.includes('enforceRateLimit()'), `${p}: invite codes can be guessed without a limit`);
    }
    const review = read('src/app/api/admin/studio/submissions/[id]/route.ts');
    assert.ok(review.includes("'studio_suspended'"), 'a paused studio\'s game can be approved');
    const messages = read('src/lib/studio/messages.ts');
    assert.ok(messages.includes("kind: 'NOTE', createdAt"), 'verdicts and resubmits eat the 20-a-day quota');
    assert.ok(messages.includes('pg_advisory_xact_lock'), 'parallel sends can pass the quota');
});

test('the QA desk is usable on a phone: 16px fields, 44px targets, a confirm before approve and reject', () => {
    const panel = read('src/components/admin/studio-panel.tsx');
    const field = panel.match(/const field = '([^']+)'/)?.[1] ?? '';
    assert.ok(field.includes('text-base') && field.includes('min-h-11'), field);
    const btn = panel.match(/const btn = '([^']+)'/)?.[1] ?? '';
    assert.ok(btn.includes('min-h-11'), btn);
    assert.ok(panel.includes("'stq.confirmApprove'") && panel.includes("'stq.confirmReject'"));
    assert.ok(panel.includes("bad_state: 'stq.staleState'"));
});

test('launchpad: no plan opens with a milestone already due; a failed load says so', () => {
    const admin = read('src/app/api/admin/launchpad/[id]/route.ts');
    assert.ok(/action === 'open' && round\.milestones\.some\(.*vnDate\(\)\)\) return \{ error: 'dates' \}/.test(admin));
    const view = read('src/app/[lang]/launchpad/[id]/round-view.tsx');
    assert.ok(view.includes('c.loadFailed'));
    for (const loc of ['ar', 'es', 'fr', 'hi', 'it', 'ja', 'ko', 'pt', 'ru', 'zh'])
        assert.ok(read(`src/app/[lang]/launchpad/copy-locales/${loc}.ts`).includes('loadFailed:'), loc);
});

test('the database keeps pledges and playtest requests to adults with a known birth year', () => {
    const sql = read('prisma/migrations/20270120090000_launchpad_support_adult/migration.sql');
    assert.ok(sql.includes('BEFORE INSERT OR UPDATE') && sql.includes('"RoundSupport"'));
    assert.ok(sql.includes('AFTER UPDATE OF "birthYear"'));
    // Same rule as isMinor in src/lib/player/age.ts: year - birthYear <= 18 is a minor.
    assert.ok(sql.includes("- p_birth_year > 18"));
    assert.ok(read('src/lib/player/age.ts').includes('return year - birthYear <= 18;'));
});
