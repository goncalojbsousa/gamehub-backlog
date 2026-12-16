import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';
import { fetchableUrl, isPublicIp } from '../../src/lib/studio/fetch-game';
import { blockers, frameAllowed, ownScripts, scanGame } from '../../src/lib/studio/scan';

const page = (over: Partial<Parameters<typeof scanGame>[0]> = {}) =>
    scanGame({ status: 200, isHtml: true, xFrameOptions: null, csp: null, html: '<meta name="viewport" content="width=device-width"><script src="game.js"></script>', scripts: ['G9K.roundStart()'], ...over });

test('a clean game passes; a missing page skips the rest', () => {
    const ok = page();
    assert.deepEqual(Object.values(ok.checks), Array(9).fill('pass'));
    assert.deepEqual(blockers(ok), []);
    const gone = page({ status: 404 });
    assert.deepEqual(blockers(gone), ['open']);
    assert.equal(gone.checks.noAds, 'skip');
});

test('each problem is named', () => {
    assert.equal(page({ html: '<p>x</p>' }).checks.mobile, 'fail');
    assert.equal(page({ html: '<img src="http://a.com/b.png">' }).checks.secure, 'fail');
    assert.equal(page({ scripts: ['load("https://a.magsrv.com/x")'] }).checks.safe, 'fail');
    assert.equal(page({ scripts: ['https://www.googletagmanager.com/gtag/js'] }).checks.noTrackers, 'fail');
    assert.equal(page({ title: 'Lucky Casino' }).checks.noGambling, 'fail');
    assert.equal(page({ scripts: ['var poker = 1'] }).checks.noGambling, 'pass');
    assert.equal(page({ scripts: ['PokiSDK.init()'] }).rounds, 'portal');
    assert.equal(page({ scripts: [''] }).checks.rounds, 'fail');
});

test('framing rules', () => {
    assert.equal(frameAllowed('SAMEORIGIN', null), false);
    assert.equal(frameAllowed(null, "default-src 'self'"), true);
    assert.equal(frameAllowed(null, "frame-ancestors 'self'"), false);
    assert.equal(frameAllowed('DENY', 'frame-ancestors https://game9khub.vercel.app'), true);
});

test('only the game’s own scripts are read', () => {
    assert.deepEqual(ownScripts('<script src="a.js"></script><script src=https://cdn.x.com/b.js></script><script defer src="/c.js"></script>', 'https://g.example.com/p/index.html'), ['https://g.example.com/p/a.js', 'https://g.example.com/c.js']);
});

test('the checker never leaves the public internet', () => {
    for (const ip of ['127.0.0.1', '10.1.2.3', '169.254.169.254', '192.168.1.1', '172.20.0.1', '100.64.0.1', '0.0.0.0', '224.0.0.1', '::1', 'fd00::1', 'fe80::1', '::ffff:127.0.0.1', '64:ff9b::7f00:1', '2002:7f00:1::', '2001::1']) assert.equal(isPublicIp(ip), false, ip);
    for (const ip of ['1.1.1.1', '76.76.21.21', '2606:4700:4700::1111']) assert.equal(isPublicIp(ip), true, ip);
    for (const url of ['http://a.com', 'https://localhost/x', 'https://a.com:8443', 'https://u:p@a.com', 'https://127.0.0.1', 'https://[::1]/', 'https://2130706433/', 'https://0x7f.1/', 'file:///etc/passwd']) assert.equal(fetchableUrl(url), null, url);
    assert.ok(fetchableUrl('https://play.example.com/game/'));
});

/** Runs public/g/g9k.js the way a browser would inside (or outside) a Game9K frame. */
function load({ auto = true, parent = 'https://game9khub.vercel.app' } = {}) {
    const sent: unknown[] = [];
    let now = 0;
    const window: Record<string, unknown> = { parent: { postMessage: (m: unknown) => sent.push({ ...(m as object) }) } };
    const context = vm.createContext({
        window,
        location: { ancestorOrigins: [parent] },
        document: { currentScript: { src: 'https://game9khub.vercel.app/g/g9k.js', hasAttribute: () => auto }, referrer: '' },
        navigator: { language: 'vi' },
        console: { warn: () => undefined },
        URL,
        Date: { now: () => now },
    });
    vm.runInContext(readFileSync('public/g/g9k.js', 'utf8'), context);
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return { sent, g: window as any, wait: (ms: number) => (now += ms) };
}

test('SDK: repairs the usual mistakes', () => {
    const { sent, g } = load({ auto: false });
    g.G9K.roundEnd(5); // no start
    g.G9K.roundStart();
    g.G9K.roundStart();
    g.G9K.roundEnd('12.6');
    g.G9K.roundEnd(99); // again, on the next frame
    g.G9K.roundStart();
    g.G9K.roundEnd(NaN);
    assert.deepEqual(sent, [{ type: 'g9k:round_start' }, { type: 'g9k:round_end', score: 13 }, { type: 'g9k:round_start' }, { type: 'g9k:round_end' }]);
    assert.equal(g.PokiSDK, undefined);
});

test('SDK automatic mode: portal calls become rounds, ads never run', async () => {
    const { sent, g, wait } = load();
    g.PokiSDK = { mine: true }; // the portal's own script loads later and changes nothing
    await g.PokiSDK.init();
    g.PokiSDK.gameplayStart();
    wait(3000);
    g.PokiSDK.gameplayStop(); // a quick pause
    g.PokiSDK.gameplayStart();
    g.G9K.score(40);
    wait(20000);
    g.PokiSDK.gameplayStop();
    assert.deepEqual(sent, [{ type: 'g9k:round_start' }, { type: 'g9k:round_end', score: 40 }]);
    assert.equal(await g.PokiSDK.rewardedBreak(), true);
    await g.PokiSDK.somethingNew();
    let finished = 0;
    g.CrazyGames.SDK.ad.requestAd('rewarded', { adFinished: () => finished++ });
    assert.equal(finished, 1);
});

test('SDK automatic mode leaves other sites alone', () => {
    const { g } = load({ parent: 'https://other-portal.example' });
    assert.equal(g.PokiSDK, undefined);
    assert.equal(g.CrazyGames, undefined);
    assert.equal(typeof g.G9K.roundStart, 'function');
});
