/** Doc 80 · Games that suit this device: the tier, how heavy a game is, the order, and that nothing leaves the browser. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { tierOf } from '../../src/lib/device/tier';
import { LIGHT_SCRIPT } from '../../src/lib/device/light-script';
import { fitOf, gameWeight, measuredWeight, withFit } from '../../src/lib/shelves/weight';
import { lightFirst } from '../../src/lib/shelves/shared';
import { ownGames } from '../../src/data/own-games';
import weights from '../../src/data/own-game-weights.json';

const ROOT = path.resolve(__dirname, '../..');
const read = (f: string) => readFileSync(path.join(ROOT, f), 'utf8');
const files = (dir: string): string[] =>
    readdirSync(path.join(ROOT, dir)).flatMap((n) => {
        const f = `${dir}/${n}`;
        return statSync(path.join(ROOT, f)).isDirectory() ? files(f) : /\.tsx?$/.test(n) ? [f] : [];
    });
const DEVICES: Array<[number | undefined, number, string]> = [
    [1, 4, 'light'],
    [2, 8, 'light'],
    [4, 2, 'light'],
    [4, 8, 'medium'],
    [8, 4, 'medium'],
    [8, 8, 'strong'],
    // iPhone and Firefox: no memory. Never strong, and light only on a single core.
    [undefined, 2, 'medium'],
    [undefined, 6, 'medium'],
    [undefined, 16, 'medium'],
    [undefined, 1, 'light'],
];

test('three tiers; without deviceMemory (iPhone, Firefox) the answer stays in the middle', () => {
    for (const [memory, cores, tier] of DEVICES) assert.equal(tierOf(memory, cores), tier, `${memory} GB, ${cores} cores`);
});

test('the inline script agrees with tierOf, and does nothing once the player agreed to Clarity', () => {
    const run = (deviceMemory: number | undefined, hardwareConcurrency: number, consent: string | null) => {
        const attrs: Record<string, string> = {};
        vm.runInNewContext(LIGHT_SCRIPT, {
            navigator: { deviceMemory, hardwareConcurrency },
            localStorage: { getItem: () => consent },
            document: { documentElement: { setAttribute: (k: string, v: string) => (attrs[k] = v) } },
        });
        return attrs['data-fit'] === 'light';
    };
    for (const [memory, cores, tier] of DEVICES) {
        assert.equal(run(memory, cores, null), tier === 'light');
        assert.equal(run(memory, cores, '{"v":1,"choice":"no","at":1}'), tier === 'light');
        assert.equal(run(memory, cores, '{"v":1,"choice":"yes","at":1}'), false);
    }
});

const other = (title: string, id = 'x', url = 'https://play.gamepix.com/x/embed') => ({ id, title, url });

test('weight of other games: "3D" is heavy, then the measured load speed, else medium', () => {
    assert.equal(gameWeight(other('Slope Racing 3D'), { x: 100 }), 'heavy');
    assert.equal(gameWeight(other('Fruit Flip'), {}), 'medium');
    assert.equal(gameWeight(other('Fruit Flip'), { x: 80 }), 'medium', '80 is the default of an unmeasured game');
    assert.equal(gameWeight(other('Fruit Flip'), { x: 95 }), 'light');
    assert.equal(gameWeight(other('Fruit Flip'), { x: 30 }), 'heavy');
    assert.equal(gameWeight(other('Old', 'x', 'https://cdn.htmlgames.com/a'), { x: 100 }), 'medium', 'ad-walled games never go first');
});

test('the label needs a measurement: loading fast is not enough', () => {
    assert.equal(fitOf(other('Fruit Flip'), { x: 100 }), 'light');
    assert.equal(fitOf(other('Fruit Flip'), {}), undefined);
    assert.equal(measuredWeight({ kb: 50, webgl: true, fps: 60, slow: 0 }), 'heavy');
    assert.equal(measuredWeight({ kb: 50, webgl: false, fps: 17, slow: 40 }), 'medium');
    const labelled = ownGames.filter((g) => fitOf(g, {}) === 'smooth').map((g) => g.id);
    assert.ok(labelled.includes('g9k-2048') && labelled.includes('g9k-sudoku'));
    for (const id of ['g9k-xe-ui-tuyet', 'g9k-co-vua-3d', 'g9k-pond-drop', 'g9k-ban-sao', 'g9k-co-caro']) assert.ok(!labelled.includes(id), id);
});

test('every own game was measured (run tools/perf/own-game-weight.mjs --write for a new one)', () => {
    assert.deepEqual(ownGames.map((g) => g.id).filter((id) => !(id in weights)), []);
});

test('light games lead, nothing is hidden, and each group keeps its order', () => {
    const list = ['a', 'g9k-2048', 'b', 'g9k-sudoku'].map((id) => withFit({})({ ...other(id, id), image: '', description: '', category: 'puzzle' as const }));
    assert.deepEqual(lightFirst(list).map((g) => g.id), ['g9k-2048', 'g9k-sudoku', 'a', 'b']);
});

test('the device is read in one place and never sent, stored or counted', () => {
    // procedural-textures/browser.ts is copied into the games as it is and only picks a texture size.
    const allowed = ['src/lib/device/tier.ts', 'src/lib/device/light-script.ts', 'src/lib/procedural-textures/browser.ts'];
    assert.deepEqual(files('src').filter((f) => /navigator[^\n]*\.(deviceMemory|hardwareConcurrency)|nav\.(deviceMemory|hardwareConcurrency)/.test(read(f)) && !allowed.includes(f)), []);
    for (const f of files('src/lib/device')) assert.doesNotMatch(read(f), /fetch\(|sendBeacon|setItem|cookie|record\(|clarity\(|gtag/, f);
    const users = files('src').filter((f) => /lib\/device\//.test(read(f)));
    assert.deepEqual(users.filter((f) => /app\/api|lib\/(player|clarity)|components\/(clarity|perf)/.test(f)), []);
    assert.ok(!existsSync(path.join(ROOT, 'src/app/api/device')));
});

test('the label exists in 12 languages and never says a device is weak', async () => {
    for (const code of ['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it']) assert.match(read(`src/constants/i18n/${code}.ts`), /"card\.smooth":/, code);
    assert.doesNotMatch(read('src/constants/i18n/vi.ts'), /máy (bạn )?(quá )?yếu/i);
});
