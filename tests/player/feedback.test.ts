import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { cleanPage, deviceOf, parseFeedback, FEEDBACK_KINDS, MESSAGE_MAX, MESSAGE_MIN, PER_HOUR } from '../../src/lib/feedback/rules';

const ok = { kind: 'IDEA', message: 'Thêm game cờ tướng nhé', page: '/game/abc?x=1#y', lang: 'vi', device: 'phone' };

test('a good feedback is kept, trimmed, its page reduced to a path', () => {
    assert.deepEqual(parseFeedback({ ...ok, message: '  Thêm game cờ tướng nhé  ' }), {
        kind: 'IDEA', message: 'Thêm game cờ tướng nhé', page: '/game/abc', lang: 'vi', device: 'phone',
    });
});

test('a feedback the database would refuse is refused first', () => {
    assert.equal(parseFeedback(null), null);
    assert.equal(parseFeedback({ ...ok, kind: 'SPAM' }), null);
    assert.equal(parseFeedback({ ...ok, message: '   short   ' }), null);
    assert.equal(parseFeedback({ ...ok, message: 'x'.repeat(MESSAGE_MAX + 1) }), null);
    assert.ok(parseFeedback({ ...ok, message: 'x'.repeat(MESSAGE_MIN) }));
});

test('optional fields fall back to null instead of failing', () => {
    const f = parseFeedback({ ...ok, page: 'https://evil.example/x', lang: 'vietnamese', device: 'fridge' });
    assert.deepEqual([f?.page, f?.lang, f?.device], [null, null, null]);
    assert.equal(cleanPage('//evil.example'), null);
    assert.equal(cleanPage('/feedback'), null);
    assert.equal(cleanPage('/me/time'), '/me/time');
});

test('device from the viewport width', () => {
    assert.deepEqual([deviceOf(390), deviceOf(768), deviceOf(1440), deviceOf(0)], ['phone', 'tablet', 'desktop', null]);
});

test('rules match the migration', () => {
    const sql = readFileSync('prisma/migrations/20270110090000_feedback/migration.sql', 'utf8');
    assert.ok(sql.includes(`BETWEEN ${MESSAGE_MIN} AND ${MESSAGE_MAX}`));
    assert.ok(sql.includes(`>= ${PER_HOUR} THEN`));
    assert.ok(sql.includes(`CHECK ("kind" IN (${FEEDBACK_KINDS.map((k) => `'${k}'`).join(', ')}))`));
});

test('a success answer always means the Góp ý was stored', () => {
    // A hidden "website" trap was filled by browsers for real players, who were thanked and dropped.
    const route = readFileSync('src/app/api/feedback/route.ts', 'utf8');
    const successes = route.match(/status: 201/g) ?? [];
    assert.equal(successes.length, 1);
    assert.ok(route.indexOf('prisma.feedback.create') < route.indexOf('status: 201'));
    assert.ok(!readFileSync('src/app/[lang]/feedback/feedback-view.tsx', 'utf8').includes('website'));
});
