#!/usr/bin/env node
/**
 * Find catalogue games whose embed no longer works.
 *
 *   npm run check:games [-- out.json [id …]]
 *
 * A 200 from the embed URL is not enough:
 *   · GamePix answers 200 with the same player page for any name, so its
 *     catalogue API is asked instead (404 = gone);
 *   · some GameMonetize pages only wrap a game hosted elsewhere, so the inner
 *     address is followed too.
 * Pages that load an adult or pop-up ad network are reported as unsafe:
 * children play here.
 *
 * Each failure is tried three times before it counts. Read-only: prints a
 * report, changes nothing. Exit code 1 when a game is dead or unsafe.
 */
import { writeFileSync } from 'node:fs';
import { playComboGames } from '../../src/data/playcombo-games.ts';

const PARALLEL = 8;
const TIMEOUT_MS = 20_000;
const TRIES = 3;

const [out, ...only] = process.argv.slice(2);
const games = only.length ? playComboGames.filter((g) => only.includes(g.id)) : playComboGames;

/** Adult, pop-up and push-prompt ad networks, plus adult-puzzles.com frames. */
const UNSAFE = /\b(?:pemsrv|magsrv|exosrv|realsrv|exoclick|juicyads|trafficjunky|popads|popcash|propellerads|adsterra|highperformanceformat|adult-puzzles)\.(?:com|net|org)/i;

async function get(url) {
    let last = 'unknown';
    for (let i = 0; i < TRIES; i++) {
        if (i) await new Promise((r) => setTimeout(r, 1500 * i));
        try {
            const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS), headers: { 'user-agent': 'Mozilla/5.0 (catalogue link check)' } });
            const body = await res.text();
            if (res.ok) return { ok: true, body, headers: res.headers };
            last = `HTTP ${res.status}`;
            if (res.status === 404 || res.status === 410) break;
        } catch (e) {
            last = e.cause?.code ?? e.name;
        }
    }
    return { ok: false, why: last };
}

/** The address a wrapper page loads its game from, or null for a real game page. */
export function innerUrl(html, base) {
    const code = html.replace(/<!--[\s\S]*?-->/g, '').replace(/^\s*\/\/.*$/gm, '');
    const m =
        code.match(/<iframe[^>]+src=["']((?:https?:)?\/\/[^"']+)["']/i) ??
        code.match(/\bgameUrl\s*=\s*["']((?:https?:)?\/\/[^"']+)["']/i) ??
        code.match(/<meta[^>]+http-equiv=["']refresh["'][^>]+url=((?:https?:)?\/\/[^"']+)["']/i);
    if (!m) return null;
    const url = new URL(m[1], base);
    return url.host === new URL(base).host ? null : url.href;
}

function frameBlocked(headers) {
    const xfo = headers.get('x-frame-options');
    if (xfo && /deny|sameorigin/i.test(xfo)) return `X-Frame-Options ${xfo}`;
    const ancestors = headers.get('content-security-policy')?.match(/frame-ancestors([^;]*)/i)?.[1];
    return ancestors && !/\*|https:(\s|$)/.test(ancestors) ? `frame-ancestors${ancestors}` : null;
}

async function check(game) {
    const url = new URL(game.url);
    if (url.host === 'play.gamepix.com') {
        const name = url.pathname.split('/')[1];
        const r = await get(`https://api.gamepix.com/v3/games/ns/${name}`);
        return r.ok ? null : `GamePix: ${r.why}`;
    }
    const page = await get(game.url);
    if (!page.ok) return page.why;
    const blocked = frameBlocked(page.headers);
    if (blocked) return blocked;
    const unsafe = page.body.match(UNSAFE);
    if (unsafe) return `unsafe ads: ${unsafe[0]}`;
    const inner = innerUrl(page.body, game.url);
    if (!inner) return null;
    const r = await get(inner);
    if (!r.ok) return `${new URL(inner).host}: ${r.why}`;
    const innerBlocked = frameBlocked(r.headers);
    return innerBlocked ? `${new URL(inner).host}: ${innerBlocked}` : null;
}

const dead = [];
let next = 0;
await Promise.all(
    Array.from({ length: PARALLEL }, async () => {
        while (next < games.length) {
            const game = games[next++];
            const why = await check(game);
            if (why) dead.push({ id: game.id, title: game.title, category: game.category, url: game.url, why });
        }
    })
);
const order = new Map(games.map((g, i) => [g.id, i]));
dead.sort((a, b) => order.get(a.id) - order.get(b.id));
for (const d of dead) console.log(`${d.id}\t${d.title}\t${d.why}`);
console.log(`\n${games.length} checked, ${dead.length} dead or unsafe`);
if (out) writeFileSync(out, JSON.stringify(dead, null, 2) + '\n');
process.exitCode = dead.length ? 1 : 0;
