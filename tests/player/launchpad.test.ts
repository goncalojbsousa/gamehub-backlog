import assert from 'node:assert/strict';
import { test } from 'node:test';
import { adminActions, canCancel, canDeliver, currentMilestone, isLate, progressOf, roundSchema, supportSchema, vnDate } from '@/src/lib/launchpad/rules';

const inDays = (n: number) => vnDate(new Date(Date.now() + n * 86_400_000));
const plan = () => ({
    gameSlug: 'st-abc12345',
    version: '1.1',
    title: 'Thêm 20 màn mới',
    goals: 'Thêm 20 màn chơi và chế độ hai người trên một máy.',
    budgetVnd: 30_000_000,
    budgetUse: 'Vẽ hình 12 triệu, lập trình 18 triệu đồng.',
    risks: 'Chế độ hai người có thể chậm trên máy yếu.',
    milestones: [
        { deliverable: 'Bản thử có 10 màn', percent: 40, dueOn: inDays(30) },
        { deliverable: 'Bản đầy đủ 20 màn', percent: 60, dueOn: inDays(60) },
    ],
});
const problems = (p: unknown) => {
    const r = roundSchema.safeParse(p);
    return r.success ? [] : r.error.issues.map((i) => String(i.path[0]));
};

test('a complete plan passes', () => assert.deepEqual(problems(plan()), []));

test('milestones add up to 100, stay in order and end within a year', () => {
    const p = plan();
    p.milestones[1].percent = 50;
    assert.deepEqual(problems(p), ['percent']);
    const q = plan();
    q.milestones[0].dueOn = inDays(90);
    assert.deepEqual(problems(q), ['order']);
    const late = plan();
    late.milestones[1].dueOn = inDays(400);
    assert.deepEqual(problems(late), ['dates']);
    const past = plan();
    past.milestones[0].dueOn = inDays(0);
    assert.deepEqual(problems(past), ['dates']);
});

test('milestones are done one by one, and only proof brings the accept button', () => {
    const ms = [{ position: 2, status: 'PLANNED' }, { position: 1, status: 'ACCEPTED' }];
    assert.equal(currentMilestone(ms)?.position, 2);
    assert.equal(canDeliver('BUILDING', { status: 'PLANNED' }), true);
    assert.equal(canDeliver('OPEN', { status: 'PLANNED' }), false);
    assert.deepEqual(adminActions('BUILDING', { status: 'PLANNED' }), []);
    assert.deepEqual(adminActions('BUILDING', { status: 'SUBMITTED' }), ['accept', 'redo']);
    assert.deepEqual(adminActions('DELIVERED', null), []);
    assert.equal(canCancel('DELIVERED'), false);
});

test('progress counts accepted work only; the due day itself is on time', () => {
    assert.equal(progressOf([{ status: 'ACCEPTED', percent: 40 }, { status: 'SUBMITTED', percent: 60 }]), 40);
    assert.equal(isLate({ status: 'PLANNED', dueOn: '2026-12-16' }, '2026-12-16'), false);
    assert.equal(isLate({ status: 'PLANNED', dueOn: '2026-12-15' }, '2026-12-16'), true);
    assert.equal(isLate({ status: 'ACCEPTED', dueOn: '2026-12-01' }, '2026-12-16'), false);
});

test('players can only name an amount from the list', () => {
    assert.equal(supportSchema.safeParse({ amountVnd: 100_000 }).success, true);
    assert.equal(supportSchema.safeParse({ amountVnd: 9_999_999 }).success, false);
    assert.equal(supportSchema.safeParse({ amountVnd: -1 }).success, false);
});
