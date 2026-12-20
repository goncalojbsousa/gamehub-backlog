/** S4 · Tiến sĩ xác nhận game: the pure rules (docs/nghiep-vu/17-tien-si-xac-nhan-game.md). */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import {
    BRIEF_CODE_RE, REQ_CODE_RE, briefFieldsSchema, briefMissing, canExpand, changeAllowed, changePatchSchema, countsAsEvidence, expertLabel,
    failingMetrics, formProblems, gateActionSchema, gateBlockers, itemsUnder, killKeys, metricPasses, nextBriefCode, nextRequirementCode,
    parseScores, realDevices, requiredSignatures, softLaunchWindow, thresholdsFor, verificationCreateSchema, versionLabel, type EvidenceLite, type Metrics,
} from '../../src/lib/expert/rules';
import { hashSignCode, newSignCode } from '../../src/lib/expert/codes';
import { sendSignCode, setExpertMailer, signCodeText, type SignCodeMail } from '../../src/lib/expert/mailer';
import vi from '../../src/constants/i18n/vi';

const ROOT = path.resolve(__dirname, '../..');
const good = { learn: 5, impact: 4, snappy: 5, agency: 4, retry: 4, midrange: 4, age: 5, noBait: 5 };
const pass = { legal: 'pass', safety: 'pass', fair: 'pass', tech: 'pass' } as const;

test('brief and requirement codes count up and are never reused', () => {
    assert.equal(nextBriefCode(2027, []), 'G9-DB-2027-001');
    assert.equal(nextBriefCode(2027, ['G9-DB-2027-003', 'G9-DB-2026-009', 'G9-DB-2027-001']), 'G9-DB-2027-004');
    assert.match(nextBriefCode(2027, ['G9-DB-2027-004']), BRIEF_CODE_RE);
    assert.equal(nextRequirementCode('SAFE', ['G9-GAME-001', 'G9-GAME-002']), 'G9-SAFE-001');
    // G9-GAME-002 retired: the next GAME code is still 003.
    assert.equal(nextRequirementCode('GAME', ['G9-GAME-001', 'G9-GAME-002']), 'G9-GAME-003');
    assert.match('G9-TECH-001', REQ_CODE_RE);
    assert.doesNotMatch('G9-FUN-001', REQ_CODE_RE);
    assert.equal(versionLabel(0, 3), '0.3');
    assert.equal(versionLabel(1, 0), '1.0');
});

test('a brief: 1–3 verbs, a 60–90 second loop, day 7 under day 1', () => {
    const base = { title: 'Cầu Vượt Sao', audience: '8–14 tuổi', minDevice: 'Android tầm trung', verbs: ['steer', 'fix'], loopSeconds: 75, loopText: 'Lái tàu qua dải sao, ghép mảnh cầu.', extraKills: [], d1Pct: 30, d7Pct: 12, studioId: null, requirements: [{ kind: 'GAME', text: 'Hiểu sau một lần xem' }] };
    assert.ok(briefFieldsSchema.safeParse(base).success);
    assert.ok(!briefFieldsSchema.safeParse({ ...base, loopSeconds: 120 }).success);
    assert.ok(!briefFieldsSchema.safeParse({ ...base, verbs: ['steer', 'fix', 'build', 'dodge'] }).success);
    assert.ok(!briefFieldsSchema.safeParse({ ...base, verbs: ['steer', 'steer'] }).success);
    assert.ok(!briefFieldsSchema.safeParse({ ...base, verbs: ['shoot'] }).success);
    assert.ok(!briefFieldsSchema.safeParse({ ...base, d7Pct: 40 }).success);
    assert.ok(!briefFieldsSchema.safeParse({ ...base, requirements: [{ code: 'G9-GAME-001', kind: 'GAME', text: 'cả hai' }] }).success);
    assert.deepEqual(briefMissing({ ...base, requirements: 1 }), []);
    assert.deepEqual(briefMissing({ ...base, verbs: [], loopText: 'ngắn', requirements: 0 }), ['verbs', 'loopText', 'requirements']);
});

test('stop rule: while G1 needs work a change may not add requirements', () => {
    const add = changePatchSchema.parse({ add: [{ kind: 'GAME', text: 'Thêm màn thưởng' }] });
    const reword = changePatchSchema.parse({ loopText: 'Vòng chơi ngắn hơn, ghép 3 mảnh.' });
    assert.deepEqual(changeAllowed(add, 'CHANGES'), { ok: false, error: 'stop_rule' });
    assert.deepEqual(changeAllowed(reword, 'CHANGES'), { ok: true });
    assert.deepEqual(changeAllowed(add, 'PENDING'), { ok: true });
    assert.deepEqual(changeAllowed(changePatchSchema.parse({}), null), { ok: false, error: 'invalid' });
});

test('gates: only real devices count, G1 needs two phones, gates go in order', () => {
    const ev = (kind: EvidenceLite['kind'], device: string | null = null, status: EvidenceLite['status'] = 'OK'): EvidenceLite => ({ kind, device, status });
    assert.equal(countsAsEvidence('VIDEO'), false);
    assert.equal(countsAsEvidence('SLIDE'), false);
    assert.equal(countsAsEvidence('DEVICE'), true);
    assert.equal(realDevices([ev('DEVICE', 'Samsung A15'), ev('DEVICE', ' samsung a15'), ev('DEVICE', 'iPhone SE 2', 'REVIEW')]), 1);
    assert.deepEqual(gateBlockers('G1', [ev('VIDEO'), ev('SLIDE')], { previousPassed: true }), ['evidence', 'devices']);
    assert.deepEqual(gateBlockers('G1', [ev('DEVICE', 'Samsung A15'), ev('DEVICE', 'iPhone SE 2')], { previousPassed: true }), []);
    assert.deepEqual(gateBlockers('G2', [ev('PLAYTEST')], { previousPassed: false }), ['order']);
    assert.deepEqual(gateBlockers('G3', [], { previousPassed: true, verified: false }), ['verified']);
    assert.deepEqual(gateBlockers('G3', [], { previousPassed: true, verified: true, selfSent: true, submissionApproved: false }), ['approved']);
    assert.deepEqual(gateBlockers('G4', [], { previousPassed: true, lastDecision: 'FIX_RETRY' }), ['expand']);
    assert.deepEqual(gateBlockers('G4', [], { previousPassed: true, lastDecision: 'EXPAND' }), []);
    assert.ok(!gateActionSchema.safeParse({ action: 'evidence', kind: 'DEVICE', title: 'Bản 0.4.1' }).success, 'a device run names the phone');
    assert.ok(gateActionSchema.safeParse({ action: 'evidence', kind: 'DEVICE', title: 'Bản 0.4.1', device: 'Samsung A15' }).success);
    assert.ok(!gateActionSchema.safeParse({ action: 'evidence', kind: 'BUILD', title: 'Bản', url: 'http://x.test' }).success, 'https only');
});

test('a form passes with 4 commitments, no knock-out, every item ≥ 4, ≥ 5 playtesters', () => {
    assert.deepEqual(formProblems({ commitments: pass, killHits: [], scores: good, playtesters: 6 }), []);
    assert.deepEqual(formProblems({ commitments: { ...pass, fair: 'fail' }, killHits: [], scores: good, playtesters: 6 }), ['commitments']);
    assert.deepEqual(formProblems({ commitments: pass, killHits: ['gambling'], scores: good, playtesters: 6 }), ['kills']);
    assert.deepEqual(formProblems({ commitments: pass, killHits: [], scores: { ...good, retry: 3 }, playtesters: 6 }), ['scores']);
    assert.deepEqual(formProblems({ commitments: pass, killHits: [], scores: { ...good, noBait: undefined }, playtesters: 6 }), ['scores']);
    assert.deepEqual(formProblems({ commitments: pass, killHits: [], scores: good, playtesters: 4 }), ['playtesters']);
    assert.deepEqual(itemsUnder({ ...good, retry: 3 }), ['retry']);
    assert.deepEqual(parseScores({ learn: 5, impact: 9, snappy: 'x', agency: 2.5 }), { learn: 5 });
    assert.equal(requiredSignatures(true), 2);
    assert.equal(requiredSignatures(false), 1);
    assert.deepEqual(killKeys(['Thêm điều riêng']), ['gambling', 'strangers', 'highEnd', 'unlicensed', 'extra:0']);
    assert.ok(verificationCreateSchema.safeParse({ gameSlug: 'st-sky', buildVersion: '1.4.2', buildHash: '7C1EA90B' }).success, 'hash is lower-cased');
    assert.ok(!verificationCreateSchema.safeParse({ gameSlug: 'st-sky', buildVersion: '1.4.2', buildHash: 'abc' }).success);
});

test('soft launch: missing numbers never pass; expand only when every metric meets its threshold', () => {
    const t = thresholdsFor({ d1Pct: 30, d7Pct: 12 });
    const m: Metrics = { crashFreePct: 99.4, loadSec: 4.1, firstRoundPct: 88, likePct: 86, d1Pct: 34, d7Pct: 9, playMin: 3.5, over3Pct: 20 };
    assert.deepEqual(failingMetrics(m, t), ['d7Pct']);
    assert.equal(canExpand(m, t), false);
    assert.equal(canExpand({ ...m, d7Pct: 12 }, t), true);
    assert.equal(canExpand({ ...m, d7Pct: 12, likePct: null }, t), false);
    assert.equal(metricPasses('loadSec', 5, 5), true);
    assert.equal(metricPasses('loadSec', 5.2, 5), false);
    assert.deepEqual(softLaunchWindow('2026-12-01', '2026-12-30'), { from: '2026-12-17', to: '2026-12-30' });
    assert.deepEqual(softLaunchWindow('2026-12-25', '2026-12-30'), { from: '2026-12-25', to: '2026-12-30' });
});

test('sign codes: six digits, hash bound to the form and the signer', () => {
    for (let i = 0; i < 50; i++) assert.match(newSignCode(), /^\d{6}$/);
    const a = hashSignCode('f1', 'u1', '123456');
    assert.match(a, /^[0-9a-f]{64}$/);
    assert.equal(a, hashSignCode('f1', 'u1', ' 123456 '));
    assert.notEqual(a, hashSignCode('f2', 'u1', '123456'));
    assert.notEqual(a, hashSignCode('f1', 'u2', '123456'));
});

test('the mailer is replaceable and never throws', async () => {
    const sent: SignCodeMail[] = [];
    setExpertMailer(async (m) => {
        sent.push(m);
        return true;
    });
    const mail = { to: 'ts@example.test', code: '042137', gameTitle: 'Sky Courier', buildVersion: '1.4.2', minutes: 10 };
    assert.equal(await sendSignCode(mail), true);
    assert.equal(sent[0].code, '042137');
    assert.match(signCodeText(mail).text, /042137/);
    assert.match(signCodeText(mail).text, /10 phút/);
    assert.equal(await sendSignCode({ ...mail, to: '' }), false, 'no address, no mail');
    setExpertMailer(async () => {
        throw new Error('smtp down');
    });
    assert.equal(await sendSignCode(mail), false);
    setExpertMailer(null);
});

test('public label: the field only, never a name or an email', () => {
    assert.equal(expertLabel('Thiết kế game'), 'TS. Thiết kế game');
    assert.equal(expertLabel('PGS. Tâm lý học'), 'PGS. Tâm lý học');
});

test('X5: the badge sits outside the player and only under the page; every expert key is translated', () => {
    const page = readFileSync(path.join(ROOT, 'src/app/[lang]/play/[id]/page.tsx'), 'utf8');
    assert.equal((page.match(/ExpertBadge/g) ?? []).length, 2, 'one import and one tag');
    const frame = readFileSync(path.join(ROOT, 'src/app/[lang]/play/[id]/play-game-frame.tsx'), 'utf8');
    assert.ok(!/expert/i.test(frame), 'nothing about experts inside the player');
    const keys = Object.keys(vi).filter((k) => k.startsWith('xp.'));
    assert.ok(keys.length > 200);
    for (const lang of ['en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const src = readFileSync(path.join(ROOT, `src/constants/i18n/${lang}.ts`), 'utf8');
        for (const k of keys) assert.ok(src.includes(`"${k}":`), `${lang} misses ${k}`);
    }
});
