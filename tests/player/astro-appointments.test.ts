/**
 * A1–A5 · Hẹn giờ thiên văn (docs/nghiep-vu/23-hanh-trinh-he-mat-troi.md, mục 18).
 * Computed events against published times (errors written down), the line rule, the XP boost,
 * a group's place from the real ephemeris, and the no-gambling rule.
 */

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { ALIGN_DEG, GUESS_TOLERANCE_MS, arcSpread, bestAlignment, guessIsRight, spreadAt } from '../../src/lib/astro/align';
import { ANNOUNCE_DAYS, ANNOUNCE_DAYS_BIG, computeEvents, findAstroEvent, inPresenceWindow, isAstroId, sunLongitude, vnWeekStart, vnClock, vnDayOf, type AstroEvent } from '../../src/lib/astro/events';
import { BOOST_FACTOR, boostFactor, stageBody } from '../../src/lib/astro/boost';
import { challengeOf, answerVisible, CHALLENGE_CLOSE_DAYS, guessInRange, publicEvent, publicEvents } from '../../src/lib/astro/challenge';
import { ECLIPSES, eclipseAt, isSolarEclipse, needsEyeCare } from '../../src/lib/astro/eclipses';
import { shipPlace, stageFromDone } from '../../src/lib/journey/ship-position';
import { bodyPosition } from '../../src/components/journey/solar/bodies';
import { tallyWeek, DAILY_CAP } from '../../src/lib/planet/progress';
import { timeLeft, unitsText } from '../../src/lib/astro/time-left';
import { momentCopy, eventTitleVi } from '../../src/lib/astro/copy';

const ROOT = path.resolve(__dirname, '../..');
const MIN = 60_000;
const DAY = 86_400_000;
const EVENTS = computeEvents(new Date('2026-12-01T00:00:00Z'), new Date('2028-12-31T23:59:00Z'));
const one = (pred: (e: AstroEvent) => boolean) => {
    const hits = EVENTS.filter(pred);
    assert.equal(hits.length, 1, `expected one event, got ${hits.map((e) => e.id).join(', ')}`);
    return hits[0];
};
const errMin = (e: AstroEvent, published: string) => (Date.parse(e.at) - Date.parse(published)) / MIN;

// ── Computed events against published values ──────────────────────────────────

/**
 * Seasons, USNO "Earth's Seasons" (UTC, to the minute). Measured error of this model on
 * 17/12/2026: Dec 2026 +1 min, Mar 2027 +1 min, Jun 2027 −0.3 min, Sep 2027 +0.2 min, Dec 2027 +0.7 min.
 */
test('equinoxes and solstices within 5 minutes of USNO', () => {
    const published: [string, string][] = [
        ['december-solstice', '2026-12-21T20:50:00Z'],
        ['march-equinox', '2027-03-20T20:25:00Z'],
        ['june-solstice', '2027-06-21T14:11:00Z'],
        ['september-equinox', '2027-09-23T06:02:00Z'],
        ['december-solstice', '2027-12-22T02:42:00Z'],
    ];
    for (const [kind, at] of published) {
        const e = one((x) => x.kind === kind && Math.abs(Date.parse(x.at) - Date.parse(at)) < 2 * DAY);
        assert.ok(Math.abs(errMin(e, at)) <= 5, `${kind} ${at}: ${errMin(e, at).toFixed(1)} min`);
        assert.equal(e.big, false);
    }
    // The apparent Sun is at 270° at the December solstice.
    assert.ok(Math.abs(((sunLongitude(new Date('2026-12-21T20:50:00Z')) - 270 + 540) % 360) - 180) < 0.01);
});

/**
 * Mars at opposition: 19/02/2027 15:44 UTC (published tables; others give 16:10). Measured error:
 * −1 min against 15:44. The page says "khoảng ±90 phút", the bound kept here.
 */
test('Mars opposition 19/02/2027, within 90 minutes', () => {
    const e = one((x) => x.id === 'opposition-mars-20270219');
    assert.ok(Math.abs(errMin(e, '2027-02-19T15:44:00Z')) <= 90, `${errMin(e, '2027-02-19T15:44:00Z')} min`);
    assert.deepEqual(e.bodies, ['earth', 'mars']);
    assert.equal(e.big, true);
    assert.equal(vnClock(e.at).slice(0, 10), '19/02/2027');
});

/**
 * Perihelion 03/01/2027 ≈ 02:33 UTC, aphelion 05/07/2027 ≈ 05:06 UTC (almanac tables). The
 * Keplerian elements leave out the pull of the other planets, and the distance is flat near
 * the extreme, so the error is hours: measured −2 h 57 min and +65 min. Bound kept: 4 h.
 */
test('perihelion and aphelion 2027 within 4 hours', () => {
    const p = one((x) => x.kind === 'perihelion' && x.at.startsWith('2027-01'));
    assert.ok(Math.abs(errMin(p, '2027-01-03T02:33:00Z')) <= 240, `perihelion ${errMin(p, '2027-01-03T02:33:00Z')} min`);
    const a = one((x) => x.kind === 'aphelion' && x.at.startsWith('2027-07'));
    assert.ok(Math.abs(errMin(a, '2027-07-05T05:06:00Z')) <= 240, `aphelion ${errMin(a, '2027-07-05T05:06:00Z')} min`);
});

test('total solar eclipse 02/08/2027 from the NASA table: 10:06:37 UT, big, Earth Moon Sun', () => {
    const e = one((x) => x.kind === 'eclipse-solar-total' && x.at.startsWith('2027-08-02'));
    assert.ok(Math.abs(errMin(e, '2027-08-02T10:06:37Z')) < 1);
    assert.equal(e.big, true);
    assert.deepEqual([...e.bodies].sort(), ['earth', 'moon', 'sun']);
    assert.equal(vnClock(e.at), '02/08/2027 17:06');
    for (const x of ECLIPSES) assert.ok(!Number.isNaN(eclipseAt(x).getTime()));
});

test('what Vietnam sees of each eclipse: all, only a part, or nothing', () => {
    const seen = Object.fromEntries(ECLIPSES.map((x) => [x.td.slice(0, 10), x.vietnam]));
    assert.deepEqual(seen, {
        '2027-02-06': false, '2027-02-20': true, '2027-07-18': false, '2027-08-02': 'part', '2027-08-17': false,
        '2028-01-12': false, '2028-01-26': false, '2028-07-06': true, '2028-07-22': 'part', '2028-12-31': true,
    });
    // Penumbral magnitude 0.0014: too faint to notice, so no place is named, and the page says why.
    assert.deepEqual(ECLIPSES.filter((x) => x.where === null).map((x) => x.td.slice(0, 10)), ['2027-07-18']);
    const e = one((x) => x.kind === 'eclipse-lunar-penumbral' && x.at.startsWith('2027-07-18'));
    assert.equal(e.where, null);
    assert.equal(e.big, false);
    assert.equal(one((x) => x.kind === 'eclipse-solar-total' && x.at.startsWith('2027-08-02')).vietnam, 'part');
});

test('every solar eclipse page says how to look safely, and every line of one Vietnam sees', () => {
    assert.equal(EVENTS.filter(isSolarEclipse).length, 4);
    assert.deepEqual(EVENTS.filter(needsEyeCare).map((e) => e.at.slice(0, 10)), ['2027-08-02', '2028-07-22']);
    const page = readFileSync(path.join(ROOT, 'src/components/astro/astro-event-view.tsx'), 'utf8');
    assert.match(page, /isSolarEclipse\(event\) \?.*t\('astro\.eyes'\)/);
    for (const f of ['src/components/astro/astro-calendar.tsx', 'src/components/astro/astro-group-card.tsx', 'src/app/[lang]/chip/station/station-view.tsx']) {
        assert.match(readFileSync(path.join(ROOT, f), 'utf8'), /needsEyeCare\(.*t\('astro\.eyes\.short'\)/, f);
    }
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) {
        const text = readFileSync(path.join(ROOT, `src/constants/i18n/${code}.ts`), 'utf8');
        for (const key of ['astro.eyes', 'astro.eyes.short']) assert.match(text, new RegExp(`"${key.replaceAll('.', '\\.')}":\\s*"[^"\\n]*ISO 12312-2`), `${code} ${key}`);
    }
});

test('the planet parade of 17/02/2027: Mercury, Earth, Mars, Jupiter in line from the Sun', () => {
    const e = one((x) => x.kind === 'parade' && x.at.startsWith('2027-02'));
    assert.deepEqual(e.planets, ['mercury', 'earth', 'mars', 'jupiter']);
    assert.ok((e.spread ?? 99) <= ALIGN_DEG && (e.spread ?? 0) > 5, `spread ${e.spread}`);
    assert.equal(e.id, 'parade-20270217');
    // It is the narrowest moment around: a day either side is wider.
    for (const d of [-DAY, DAY]) assert.ok(spreadAt(e.planets!, new Date(Date.parse(e.at) + d)) > e.spread!);
    // Announced nine weeks before its week (a big event), the others six weeks before the moment.
    assert.equal(e.announceAt, new Date(Date.parse('2027-02-15T00:00:00+07:00') - ANNOUNCE_DAYS_BIG * DAY).toISOString());
    const solstice = EVENTS.find((x) => x.kind === 'december-solstice')!;
    assert.equal(Date.parse(solstice.at) - Date.parse(solstice.announceAt), ANNOUNCE_DAYS * DAY);
});

test('events are the same every time (worked out, never drawn), ids fit the database check', () => {
    const again = computeEvents(new Date('2026-12-01T00:00:00Z'), new Date('2028-12-31T23:59:00Z'));
    assert.deepEqual(again, EVENTS);
    const dbId = /^[a-z-]{4,40}-[0-9]{8}$/;
    for (const e of EVENTS) {
        assert.match(e.id, dbId);
        assert.ok(isAstroId(e.id));
        assert.ok(e.bodies.length >= 1 && e.bodies.length <= 8);
    }
    assert.equal(new Set(EVENTS.map((e) => e.id)).size, EVENTS.length);
    // An event far from today is still found by its id.
    assert.equal(findAstroEvent('eclipse-lunar-total-20281231', new Date('2026-12-17T00:00:00Z'))?.kind, 'eclipse-lunar-total');
});

// ── The line ──────────────────────────────────────────────────────────────────

test('"in line" is the smallest wedge of heliocentric longitude, across 0°', () => {
    assert.equal(arcSpread([10, 20, 15]), 10);
    assert.equal(arcSpread([355, 5]), 10);
    assert.equal(arcSpread([0, 120, 240]), 240);
    assert.equal(ALIGN_DEG, 15);
    const best = bestAlignment(['mercury', 'earth', 'mars', 'jupiter'], new Date('2027-02-01T00:00:00Z'), new Date('2027-03-01T00:00:00Z'));
    assert.ok(Math.abs(best.at.getTime() - Date.parse(EVENTS.find((e) => e.kind === 'parade')!.at)) < 30 * MIN);
});

test('a guess is right within ±1 day; the answer stays hidden until the deadline', () => {
    const parade = EVENTS.find((e) => e.kind === 'parade')!;
    const at = new Date(parade.at);
    assert.ok(guessIsRight(new Date(at.getTime() + GUESS_TOLERANCE_MS), at));
    assert.ok(!guessIsRight(new Date(at.getTime() - GUESS_TOLERANCE_MS - MIN), at));
    const rule = challengeOf(parade)!;
    // Two days before the Monday of its week, so the deadline does not tell the day.
    assert.equal(rule.deadline, new Date(Date.parse('2027-02-15T00:00:00+07:00') - CHALLENGE_CLOSE_DAYS * DAY).toISOString());
    assert.ok(Date.parse(parade.at) - Date.parse(rule.deadline) >= CHALLENGE_CLOSE_DAYS * DAY);
    assert.equal(rule.opensAt, parade.announceAt);
    assert.equal(answerVisible(rule, new Date(Date.parse(rule.deadline) - 1)), false);
    assert.equal(answerVisible(rule, new Date(Date.parse(rule.deadline) + 1)), true);
    assert.equal(challengeOf(EVENTS.find((e) => e.kind === 'opposition')!), null);
});

test('until the deadline only the week of a parade leaves the server: id, time, width, order, any day of the week', () => {
    const parade = EVENTS.find((e) => e.kind === 'parade')!;
    const before = new Date('2026-12-23T00:00:00Z');
    const pub = publicEvent(parade, before);
    assert.equal(pub.id, 'parade-2027-w07');
    assert.ok(isAstroId(pub.id));
    assert.deepEqual(pub.week, { from: '2027-02-15', to: '2027-02-21' });
    assert.equal(pub.at, '2027-02-14T17:00:00.000Z', 'Monday 00:00 in Vietnam, not the moment');
    const text = JSON.stringify({ pub, rule: challengeOf(parade) });
    assert.doesNotMatch(text, /20270217|2027-02-1[678]|spread|7\.2/);
    // Dates that would have told the day: the old opening (at − 63 days) and deadline (at − 2 days).
    for (const d of [2, ANNOUNCE_DAYS_BIG]) assert.ok(!text.includes(new Date(Date.parse(parade.at) - d * DAY).toISOString().slice(11, 19)));
    // Trying the days one by one: every day of the week opens it, the days around do not.
    const found = (day: string) => findAstroEvent(`parade-${day}`, before)?.id ?? null;
    for (let d = 15; d <= 21; d++) assert.equal(found(`202702${d}`), parade.id);
    assert.equal(found('20270214'), null);
    assert.equal(found('20270222'), null);
    assert.equal(findAstroEvent('parade-2027-w07', before)?.id, parade.id);
    assert.equal(findAstroEvent('parade-2027-w08', before), null);
    // The list is in the order of what is public.
    const list = publicEvents(EVENTS, before);
    assert.deepEqual(list.map((e) => e.at), [...list.map((e) => e.at)].sort());
    // After the deadline: everything, under the same address.
    const after = publicEvent(parade, new Date('2027-02-13T00:00:00+07:00'));
    assert.deepEqual([publicEvent(parade, new Date(Date.parse('2027-02-13T00:00:00+07:00') + 1)).at, after.week?.from, after.id], [parade.at, '2027-02-15', 'parade-2027-w07']);
    assert.equal(publicEvent(EVENTS.find((e) => e.kind === 'opposition')!, before).week, undefined);
});

test('the edge of the dates a guess may name is counted from the week, inside what the database takes', () => {
    const parade = EVENTS.find((e) => e.kind === 'parade')!;
    const rule = challengeOf(parade)!;
    const edge = vnWeekStart(parade.at) + 60 * DAY;
    assert.ok(guessInRange(parade, rule, new Date(edge)));
    assert.ok(!guessInRange(parade, rule, new Date(edge + 1)));
    assert.ok(edge <= Date.parse(parade.at) + 60 * DAY);
    assert.ok(guessInRange(parade, rule, new Date(parade.at)));
});

test('every page and API that lists events sends the public copy', () => {
    const root = path.join(ROOT, 'src');
    const files = readdirSync(root, { recursive: true, encoding: 'utf8' }).filter((f) => /\.tsx?$/.test(f));
    const readers = files.filter((f) => /\b(eventsAround|findAstroEvent)\(/.test(readFileSync(path.join(root, f), 'utf8')) && !f.includes('lib/astro/events.ts'));
    assert.ok(readers.length >= 5);
    for (const f of readers) assert.match(readFileSync(path.join(root, f), 'utf8'), /publicEvents?\(|publicId\(/, f);
});

test('"Tôi đã ở đó" only within ±10 minutes', () => {
    const e = { at: '2027-02-19T15:43:00Z' };
    assert.ok(inPresenceWindow(e, new Date('2027-02-19T15:53:00Z')));
    assert.ok(inPresenceWindow(e, new Date('2027-02-19T15:33:00Z')));
    assert.ok(!inPresenceWindow(e, new Date('2027-02-19T15:53:01Z')));
    assert.ok(!inPresenceWindow(e, new Date('2027-02-19T15:32:59Z')));
});

// ── "Hành tinh của bạn vào cuộc" ──────────────────────────────────────────────

test('double group XP on the Vietnam day of a big event, for a group on a body in it', () => {
    const mars = EVENTS.find((e) => e.id === 'opposition-mars-20270219')!;
    const day = vnDayOf(mars.at);
    assert.equal(day, '2027-02-19');
    assert.equal(boostFactor('mars', day, EVENTS), BOOST_FACTOR);
    assert.equal(boostFactor('earth', day, EVENTS), 2);
    assert.equal(boostFactor('moon', day, EVENTS), 1);
    assert.equal(boostFactor('mars', '2027-02-20', EVENTS), 1);
    // A small event (solstice) doubles nothing.
    const solstice = EVENTS.find((e) => e.kind === 'december-solstice')!;
    assert.equal(boostFactor('earth', vnDayOf(solstice.at), EVENTS), 1);
    // The eclipse puts the Moon in play.
    assert.equal(boostFactor('moon', '2027-08-02', EVENTS), 2);
    assert.equal(stageBody(1), 'earth');
    assert.equal(stageBody(3), 'mars');
    assert.equal(stageBody(null), 'sun');
});

test('the factor multiplies what a member gave after the 60 XP cap', () => {
    const rows = [
        { playerId: 'a', day: '2027-02-19', xp: 100 },
        { playerId: 'b', day: '2027-02-19', xp: 20 },
        { playerId: 'a', day: '2027-02-18', xp: 100 },
    ];
    const plain = tallyWeek(rows);
    const boosted = tallyWeek(rows, new Map([['2027-02-19', 2]]));
    assert.equal(plain.xp, DAILY_CAP + 20 + DAILY_CAP);
    assert.equal(boosted.xp, 2 * DAILY_CAP + 40 + DAILY_CAP);
    assert.equal(boosted.byPlayer.get('a'), 3 * DAILY_CAP);
    assert.equal(boosted.byDay.get('2027-02-19'), 160);
    assert.equal(boosted.byDay.get('2027-02-18'), 60);
});

// ── A group's place ───────────────────────────────────────────────────────────

test('a group is where the real body of its stage is (AU, Sun at the origin), never random', () => {
    const at = new Date('2026-12-17T12:00:00Z');
    const earth = shipPlace(1, at);
    const e = bodyPosition('earth', at);
    assert.equal(earth.body, 'earth');
    assert.ok(Math.abs(earth.au.x - e.x) < 0.001 && Math.abs(earth.au.y - e.y) < 0.001 && Math.abs(earth.au.z - e.z) < 0.001);
    // Documented example (mục 9a): Trái Đất (0,08; 0,98; 0,00) on 17/12/2026 12:00 UTC.
    assert.equal(earth.au.x.toFixed(2), '0.08');
    assert.equal(earth.au.y.toFixed(2), '0.98');
    assert.deepEqual(shipPlace(1, at), earth);
    assert.equal(shipPlace(2, at).body, 'moon');
    assert.deepEqual(shipPlace(null, at).au, { x: 0, y: 0, z: 0 });
    assert.equal(stageFromDone(0), 1);
    assert.equal(stageFromDone(2), 3);
    assert.equal(stageFromDone(10), null);
    // The old random coordinates are read nowhere a player sees.
    for (const f of ['src/app/[lang]/friends/friends-view.tsx', 'src/components/home/group-strip.tsx', 'src/lib/planet/workshop-server.ts', 'src/app/[lang]/friends/[id]/group-view.tsx']) {
        const src = readFileSync(path.join(ROOT, f), 'utf8');
        assert.doesNotMatch(src, /parsePos|CoordChips|randomPos|posX !==|g\.planet\.pos\b/, f);
    }
});

// ── No gambling, one migration, 12 languages ──────────────────────────────────

test('nothing drawn, nothing paid: no randomness in the astro code, rewards are badges', () => {
    const dir = path.join(ROOT, 'src/lib/astro');
    for (const f of readdirSync(dir)) {
        const src = readFileSync(path.join(dir, f), 'utf8');
        assert.doesNotMatch(src, /Math\.random|randomInt|crypto\.random/, f);
    }
    const copy = momentCopy(EVENTS.find((e) => e.kind === 'parade')!, null);
    assert.match(copy.headline, /^Bạn của bạn đã ở đó: Diễu hành hành tinh/);
    assert.match(eventTitleVi(EVENTS.find((e) => e.id === 'opposition-mars-20270219')!), /^Sao Hỏa xung đối$/);
});

test('one migration for the feature, after p0_launchpad_gates, never dropping data', () => {
    const migs = readdirSync(path.join(ROOT, 'prisma/migrations')).filter((d) => d.endsWith('_astro_appointments'));
    assert.deepEqual(migs, ['20270106090000_astro_appointments']);
    assert.ok(migs[0] > '20270105090000_p0_launchpad_gates');
    const sql = readFileSync(path.join(ROOT, 'prisma/migrations', migs[0], 'migration.sql'), 'utf8');
    assert.doesNotMatch(sql, /DROP\s+(TABLE|COLUMN)/i);
    assert.match(sql, /astro_presence\.window/);
});

test('every astro key is in all 12 languages', () => {
    const LANGS = ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'];
    const keysOf = (l: string) => {
        const src = readFileSync(path.join(ROOT, `src/constants/i18n/${l}.ts`), 'utf8');
        return [...src.matchAll(/^\s*"((?:astro\.|badge\.astroThere)[^"]+)":/gm)].map((m) => m[1]).sort();
    };
    const vi = keysOf('vi');
    assert.ok(vi.length >= 80);
    for (const l of LANGS) assert.deepEqual(keysOf(l), vi, l);
    for (const e of EVENTS) assert.ok(vi.includes(`astro.kind.${e.kind}`), e.kind);
});

test('the time left shows days and hours, minutes in the last hour, never seconds', () => {
    const HOUR = 60 * MIN;
    const vi = (ms: number) => {
        const left = timeLeft(ms);
        return typeof left === 'string' ? left : unitsText(left, 'vi');
    };
    assert.equal(vi(3 * DAY + 4 * HOUR + 59 * MIN + 59_000), '3 ngày 4 giờ');
    assert.equal(vi(3 * DAY + 5 * MIN), '3 ngày');
    assert.equal(vi(HOUR), '1 giờ');
    assert.equal(vi(HOUR - 1), '59 phút');
    assert.equal(vi(25 * MIN + 30_000), '25 phút');
    assert.equal(vi(10 * MIN), 'live');
    assert.equal(vi(-10 * MIN), 'live');
    assert.equal(vi(-10 * MIN - 1), 'past');
    assert.equal(unitsText([[1, 'day'], [2, 'hour']], 'en'), '1 day 2 hours');
});
