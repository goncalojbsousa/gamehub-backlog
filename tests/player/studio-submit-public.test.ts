/**
 * Gửi game công khai (21/12/2026, after IGVN's submit page): /studio/submit is
 * public and indexed, shows what Game9K welcomes and never takes, has "New game /
 * Update a game" tabs, and asks where the game is (stage).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { STAGES, LAUNCHPAD_STAGES, submissionSchema } from '../../src/lib/studio/rules';
import { ROBOTS_DISALLOW } from '../../src/lib/seo/robots';
import { SITEMAP_PAGES, isPrivatePath } from '../../src/lib/seo/sitemap';

const read = (p: string) => readFileSync(p, 'utf8');
const dir = 'src/app/[lang]/studio/submit/';

test('stage: four values, the same as the database check', () => {
    assert.deepEqual([...STAGES], ['PROTOTYPE', 'TESTING', 'FUNDING', 'RELEASED']);
    assert.deepEqual([...LAUNCHPAD_STAGES], ['PROTOTYPE', 'TESTING', 'FUNDING']);
    const sql = read('prisma/migrations/20270121120000_submission_stage/migration.sql');
    for (const s of STAGES) assert.ok(sql.includes(`'${s}'`), s);
    assert.match(read('prisma/schema.prisma'), /stage\s+String\?\s+@db\.VarChar\(10\)/);
});

test('stage is required on a new submission and must be one of the four', () => {
    const shape = submissionSchema.shape.stage;
    assert.equal(shape.safeParse('FUNDING').success, true);
    assert.equal(shape.safeParse('').success, false);
    assert.equal(shape.safeParse('BETA').success, false);
    assert.equal(shape.safeParse(undefined).success, false);
});

test('/studio/submit is public: in the sitemap, not blocked by robots', () => {
    assert.ok((SITEMAP_PAGES as readonly string[]).includes('/studio/submit'));
    assert.equal(isPrivatePath('/studio/submit'), false);
    assert.ok(!ROBOTS_DISALLOW.some((p) => '/studio/submit'.startsWith(p)));
    assert.ok(!read(`${dir}page.tsx`).includes('index: false'));
    // The pages behind it stay private.
    assert.equal(isPrivatePath('/studio/games/x'), true);
    assert.equal(isPrivatePath('/studio/launchpad'), true);
});

test('the criteria render outside the form’s Suspense, so they reach the HTML', () => {
    const page = read(`${dir}submit-page.tsx`);
    const crit = page.indexOf('<SubmitCriteria');
    assert.ok(crit > page.indexOf('</Suspense>') || crit < page.indexOf('<Suspense'), 'criteria outside Suspense');
    const criteria = read(`${dir}criteria.tsx`);
    for (const k of ['s.welcome', 'c.need', '/studio/rules']) assert.ok(criteria.includes(k), k);
});

test('the form has the two tabs, the studio picker and a required stage', () => {
    const v = read(`${dir}submit-view.tsx`);
    for (const k of ['s.tabNew', 's.tabUpdate', '?tab=update', 'PickStudio', 'UpdateList', '/studio/launchpad', '/builds']) assert.ok(v.includes(k), k);
    assert.match(v, /value=\{draft\.stage\}.*\brequired>/);
});

test('the technical card keeps Game9K’s own line (no card games, gambling or crypto); no separate "not taken" card', () => {
    const studio = read('src/app/[lang]/studio/copy.ts');
    assert.match(studio, /Không cờ bạc, bài lá, casino/);
    assert.match(studio, /Không crypto, NFT, token/);
    assert.ok(!read(`${dir}criteria.tsx`).includes('notFit'));
    // Every language has the whole set of new words (the type checks the keys; here the lists are full).
    for (const f of readdirSync('src/app/[lang]/studio/submit/copy-locales')) {
        const s = read(`src/app/[lang]/studio/submit/copy-locales/${f}`);
        for (const k of ['welcome:', 'start:', 'stage: {', 'stageHint:']) assert.ok(s.includes(k), `${f} ${k}`);
    }
});
