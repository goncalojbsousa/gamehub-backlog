/**
 * G3 xem trước, G6 studio không người quản lý và các việc nhỏ của tài liệu 53
 * (docs/nghiep-vu/56-xem-truoc-va-studio-khong-nguoi-quan-ly.md).
 */
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { PLAY_FRAME_ALLOW, PREVIEW_SIZES, fitScale, previewChecks, previewEvent, previewFrame } from '../../src/lib/studio/preview';
import { frameSandbox } from '../../src/lib/player/sandbox';
import { memberName, restoreCheck, seesPrivate } from '../../src/lib/studio/members';
import { checkGame } from '../../src/lib/studio/fetch-game';
import { GAME_RULES } from '../../src/lib/studio/game-rules';
import { safeReturnPath } from '../../src/lib/auth/safeReturnPath';
import type { ScanReport } from '../../src/lib/studio/scan';

const read = (p: string) => readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8');
const PAGE = 'https://game9k.com';
const clean: ScanReport = {
    checks: { open: 'pass', frame: 'pass', safe: 'pass', noAds: 'pass', noTrackers: 'pass', noGambling: 'pass', secure: 'pass', mobile: 'pass', rounds: 'pass' },
    rounds: 'g9k',
};

test('G3: the preview frame is the shelf frame (sandbox, features, referrer) at 390×844 and 1440×900', () => {
    assert.deepEqual(PREVIEW_SIZES, { phone: [390, 844], laptop: [1440, 900] });
    const ext = previewFrame('https://studio.example.com/game/', PAGE);
    assert.equal(ext.sandbox, frameSandbox('https://studio.example.com/game/', PAGE, false).sandbox);
    assert.match(ext.sandbox, /allow-same-origin/);
    assert.equal(ext.referrerPolicy, 'no-referrer');
    // A link on Game9K itself never keeps our origin, as on /play/[id].
    const own = previewFrame('https://game9k.com/g/x/', PAGE);
    assert.ok(own.opaque);
    assert.doesNotMatch(own.sandbox, /allow-same-origin/);
    const play = read('src/app/[lang]/play/[id]/play-game-frame.tsx');
    // Own games add web-share for their round video; every other game gets exactly the preview's features.
    assert.ok(play.includes(`allow={own ? '${PLAY_FRAME_ALLOW}; web-share' : '${PLAY_FRAME_ALLOW}'}`), 'play page frame features changed: update PLAY_FRAME_ALLOW');
    assert.match(play, /frameSandbox\(game\.url/);
    // The tester page uses the same frame now (it used to keep allow-same-origin for every link).
    const inspector = read('src/app/[lang]/playground/test-game/inspector-view.tsx');
    assert.match(inspector, /previewFrame\(game\.url/);
    assert.doesNotMatch(inspector, /sandbox="allow-scripts allow-same-origin/);
    assert.match(inspector, /laptop: \[1440, 900\]/);
});

test('G3: only SDK messages from the game’s own origin count; nothing is recorded', () => {
    const url = 'https://studio.example.com/game/';
    assert.deepEqual(previewEvent({ type: 'g9k:round_start' }, 'https://studio.example.com', url, PAGE, false, 10), { type: 'round_start', at: 10 });
    assert.deepEqual(previewEvent({ type: 'g9k:round_end', score: 12 }, 'https://studio.example.com', url, PAGE, false, 20), { type: 'round_end', at: 20, score: 12 });
    assert.equal(previewEvent({ type: 'g9k:round_start' }, 'https://evil.example.net', url, PAGE, false, 10), null);
    assert.equal(previewEvent({ type: 'g9k:round_start' }, 'null', url, PAGE, false, 10), null);
    assert.ok(previewEvent({ type: 'g9k:round_start' }, 'null', url, PAGE, true, 10));
    assert.equal(previewEvent({ type: 'hello' }, 'https://studio.example.com', url, PAGE, false, 10), null);
    const ui = read('src/components/studio/game-preview.tsx');
    // No play session, no outbox, no API call from the preview.
    assert.doesNotMatch(ui, /usePlaySession|record\(|fetch\(|\/api\//);
    const submit = read('src/app/[lang]/studio/submit/submit-view.tsx');
    assert.match(submit, /dynamic\(\(\) => import\('@\/src\/components\/studio\/game-preview'\)/);
});

test('G3: self-checks show at once: link, SDK, round_start/round_end order, errors', () => {
    const url = 'https://studio.example.com/game/';
    const waiting = previewChecks(url, 'game9k.com', null, null, []);
    assert.deepEqual(waiting, { link: 'wait', sdk: 'wait', start: 'wait', end: 'wait', order: 'wait', errors: 'wait' });
    const good = previewChecks(url, 'game9k.com', clean, 800, [
        { type: 'ready', at: 700 },
        { type: 'round_start', at: 900 },
        { type: 'round_end', at: 5000, score: 3 },
    ]);
    assert.deepEqual(good, { link: 'pass', sdk: 'pass', start: 'pass', end: 'pass', order: 'pass', errors: 'pass' });
    const bad = previewChecks(url, 'game9k.com', { ...clean, rounds: 'none' }, 800, []);
    assert.equal(bad.sdk, 'fail');
    const twice = previewChecks(url, 'game9k.com', clean, 800, [{ type: 'round_start', at: 1 }, { type: 'round_start', at: 2 }, { type: 'round_end', at: 3 }]);
    assert.equal(twice.order, 'fail');
    assert.equal(previewChecks(url, 'game9k.com', { ...clean, ownDomain: true }, 800, []).link, 'fail');
    assert.equal(previewChecks('https://game9k.com/x', 'game9k.com', null, null, []).link, 'fail');
    assert.equal(previewChecks(url, 'game9k.com', { ...clean, checks: { ...clean.checks, frame: 'fail' } }, 800, []).link, 'fail');
    assert.equal(previewChecks(url, 'game9k.com', clean, 800, [{ type: 'error', at: 5, kind: 'TypeError' }]).errors, 'fail');
    assert.equal(fitScale([1440, 900], { w: 720, h: 900 }), 0.5);
    assert.equal(fitScale([390, 844], { w: 2000, h: 2000 }), 1);
});

test('N20: a Game9K address is refused at every hop, so a 302 to game9k.com no longer passes', async () => {
    const report = await checkGame('https://www.game9k.com/g/anything/');
    assert.equal(report.ownDomain, true);
    assert.equal(report.checks.open, 'fail');
    const src = read('src/lib/studio/fetch-game.ts');
    const loop = src.slice(src.indexOf('async function get('), src.indexOf('const one ='));
    assert.match(loop, /for \(let hop[\s\S]*isGame9kHost\(url\.hostname, own\)[\s\S]*once\(url/);
    for (const p of ['src/app/api/studio/submissions/route.ts', 'src/app/api/studio/submissions/[id]/route.ts']) {
        const route = read(p);
        assert.match(route, /checkGame\(game\.playUrl, game\.title, ownHosts\(request\)\)/, p);
        assert.match(route, /report\.ownDomain\) return NextResponse\.json\(\{ error: 'own_domain'/, p);
    }
});

test('real names and the rights declaration: owners (and admins) only', () => {
    assert.equal(memberName({ username: null, name: 'Nguyễn Văn A' }, false), null);
    assert.equal(memberName({ username: 'sen', name: 'Nguyễn Văn A' }, false), 'sen');
    assert.equal(memberName({ username: null, name: 'Nguyễn Văn A' }), 'Nguyễn Văn A');
    assert.ok(seesPrivate('OWNER'));
    assert.ok(!seesPrivate('MEMBER'));
    assert.ok(!seesPrivate(null));
    const members = read('src/app/api/studio/[id]/members/route.ts');
    assert.match(members, /userId: full \|\| m\.userId === user\.id \? m\.userId : ''/);
    assert.match(members, /memberName\(m\.user, full \|\| m\.userId === user\.id\)/);
    const one = read('src/app/api/studio/submissions/[id]/route.ts');
    assert.match(one, /seesPrivate\(role\) \|\| signed\.userId === user\.id/);
    assert.match(one, /declaration: mayRead \?/);
    assert.match(read('src/lib/studio/server.ts'), /signer: role === 'OWNER' &&/);
});

test('G6: a suspended studio comes back only with an owner; admins only', () => {
    const max = 3;
    const adult = { adult: true, banned: false, otherStudios: 0 };
    assert.deepEqual(restoreCheck({ status: 'ACTIVE', owners: 1 }, false, null, max), { ok: false, error: 'bad_state' });
    assert.deepEqual(restoreCheck({ status: 'SUSPENDED', owners: 1 }, false, null, max), { ok: true, addOwner: false });
    assert.deepEqual(restoreCheck({ status: 'SUSPENDED', owners: 0 }, false, null, max), { ok: false, error: 'owner_needed' });
    assert.deepEqual(restoreCheck({ status: 'SUSPENDED', owners: 0 }, true, null, max), { ok: false, error: 'owner_unknown' });
    assert.deepEqual(restoreCheck({ status: 'SUSPENDED', owners: 0 }, true, { ...adult, adult: false }, max), { ok: false, error: 'owner_age' });
    assert.deepEqual(restoreCheck({ status: 'SUSPENDED', owners: 0 }, true, { ...adult, banned: true }, max), { ok: false, error: 'owner_age' });
    assert.deepEqual(restoreCheck({ status: 'SUSPENDED', owners: 0 }, true, { ...adult, otherStudios: 3 }, max), { ok: false, error: 'owner_full' });
    assert.deepEqual(restoreCheck({ status: 'SUSPENDED', owners: 0 }, true, adult, max), { ok: true, addOwner: true });
    for (const p of ['src/app/api/admin/studio/studios/route.ts', 'src/app/api/admin/studio/studios/[id]/route.ts']) {
        const route = read(p);
        assert.match(route, /const admin = await requireAdmin\(\);\n\s+if \(admin instanceof NextResponse\) return admin;/, p);
        if (p.includes('[id]')) assert.match(route, /refuseBanned\(\)/, p);
        assert.doesNotMatch(route, /\.delete\(/, p);
    }
});

test('G6: games leave the shelf with their studio, the database suspends an ownerless studio, no delete button', () => {
    assert.match(read('src/lib/catalog/studio.ts'), /active: r\.active && \(r\.studio === null \|\| r\.studio\.status === 'ACTIVE'\)/);
    assert.match(read('src/lib/studio/server.ts'), /live: status === 'APPROVED' && studio\.status === 'ACTIVE'/);
    const sql = read('prisma/migrations/20270120120000_studio_no_owner/migration.sql');
    assert.match(sql, /CREATE CONSTRAINT TRIGGER "StudioMember_suspend_without_owner"[\s\S]*DEFERRABLE INITIALLY DEFERRED/);
    assert.match(sql, /SET search_path = ''/);
    assert.match(sql, /REVOKE ALL ON FUNCTION app_private\.studio_suspend_without_owner\(\) FROM PUBLIC/);
    assert.doesNotMatch(sql, /DELETE FROM|DROP TABLE|TRUNCATE|GRANT /i);
    const ui = read('src/app/[lang]/studio/studio-members.tsx');
    assert.match(ui, /owners <= 1[\s\S]*soloOwnerNote : c\.lastOwnerNote/);
    assert.doesNotMatch(read('src/app/api/studio/[id]/route.ts'), /export async function DELETE/);
});

test('N18: the birth-year step keeps the invite code and only follows a path on this site', () => {
    assert.match(read('src/app/[lang]/studio/studio-shared.tsx'), /`\/me\/time\?next=\$\{encodeURIComponent\(next\)\}`/);
    const time = read('src/app/[lang]/me/time/my-time-view.tsx');
    assert.match(time, /safeReturnPath\(new URLSearchParams\(window\.location\.search\)\.get\('next'\), ''\)/);
    assert.equal(safeReturnPath('/studio?join=ABCD-1234', ''), '/studio?join=ABCD-1234');
    for (const bad of ['//evil.example', 'https://evil.example', '/\\evil.example', 'javascript:alert(1)']) assert.equal(safeReturnPath(bad, ''), '');
});

test('the G9K rules and the link check speak all 12 languages', () => {
    const VI = /[ăđơưạảấầẩẫậắằẳẵặẹẻẽếềểễệỉịọỏốồổỗộớờởỡợụủứừửữựỳỵỷỹ]/i;
    const codes = GAME_RULES.map((r) => r.code);
    assert.ok(codes.includes('G9K-14'));
    const files = readdirSync(new URL('../../src/components/studio/copy-locales/', import.meta.url)).sort();
    assert.deepEqual(files, ['ar.ts', 'es.ts', 'fr.ts', 'hi.ts', 'it.ts', 'ja.ts', 'ko.ts', 'pt.ts', 'ru.ts', 'zh.ts']);
    for (const f of files) {
        const src = read(`src/components/studio/copy-locales/${f}`);
        assert.match(src, /export const rules: RuleTexts = \{/, f);
        for (const code of codes) assert.match(src, new RegExp(`'${code}': \\{ title: '[^']+', text: '[^']+' \\}`), `${f} ${code}`);
        assert.doesNotMatch(src, VI, f);
    }
    for (const p of ['src/app/[lang]/studio/rules/rules-view.tsx', 'src/components/studio/rule-chips.tsx', 'src/components/admin/studio-panel.tsx', 'src/components/studio/game-scan.tsx'])
        assert.doesNotMatch(read(p), /locale === 'vi' \? |locale\.startsWith\('vi'\) \? vi : en/, p);
    assert.match(read('tools/i18n/check-page-copy.mjs'), /'\.\.\/components\/studio'/);
    assert.match(read('docs/quy-tac/05-studio-va-tuyen-chon-game.md'), /G9K-1…14/);
});
