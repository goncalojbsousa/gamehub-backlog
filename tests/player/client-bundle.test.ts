/**
 * Guards the fast-load rule (skill game9k-fast-load): no browser code may pull
 * in the whole catalogue. Follows every value import from each 'use client'
 * file (type-only imports are erased, so they are skipped) and fails when one
 * reaches a server-only data module. The bug this catches shipped 2,000+ games
 * with descriptions in the home page's JavaScript (315 kB → 9.4 kB once fixed).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(__dirname, '../..');
// love-season/quiz-bank.ts holds the chapter 3 answers: they leave the server only after a pick.
// The string catalogues: client code reads Vietnamese from vi-strings.ts (each file's own
// groups, tools/i18n/vi-split.cjs) and other languages through load.ts, on demand.
const CATALOGUES = ['translations', ...['vi', 'en', 'zh', 'es', 'hi', 'ar', 'fr', 'pt', 'ru', 'ja', 'ko', 'it'].map((l) => `i18n/${l}`)].map((f) => `src/constants/${f}.ts`);
const HEAVY = ['src/data/playcombo-games.ts', 'src/data/playcombo-games.json', 'src/data/player-votes.json', 'src/data/own-game-weights.json', 'src/data/own-games-en.ts', 'src/lib/love-season/quiz-bank.ts', 'src/lib/news/all.generated.ts', 'src/lib/wiki/all.generated.ts', ...CATALOGUES];

function files(dir: string): string[] {
    return readdirSync(dir).flatMap((name) => {
        const full = path.join(dir, name);
        return statSync(full).isDirectory() ? files(full) : /\.(ts|tsx)$/.test(name) ? [full] : [];
    });
}

/**
 * The browser build swaps the server's whole-catalogue module for a stub
 * (next.config.mjs, NormalModuleReplacementPlugin; doc 52), so follow the stub.
 */
const BROWSER_SWAPS: Record<string, string> = {
    [path.join(ROOT, 'src/lib/i18n/ssr-catalogue.ts')]: path.join(ROOT, 'src/lib/i18n/ssr-catalogue-browser.ts'),
};

function resolve(from: string, spec: string): string | null {
    const found = resolveFile(from, spec);
    return found ? (BROWSER_SWAPS[found] ?? found) : null;
}

function resolveFile(from: string, spec: string): string | null {
    let base: string;
    if (spec.startsWith('@/')) base = path.join(ROOT, spec.slice(2));
    else if (spec.startsWith('.')) base = path.resolve(path.dirname(from), spec);
    else return null; // a package
    for (const candidate of [base, `${base}.ts`, `${base}.tsx`, path.join(base, 'index.ts'), path.join(base, 'index.tsx')]) {
        if (existsSync(candidate) && statSync(candidate).isFile()) return candidate;
    }
    return null;
}

/** Value imports and re-exports of a file (skips `import type` and `export type`). */
function imports(file: string): string[] {
    const source = readFileSync(file, 'utf8');
    const specs: string[] = [];
    const re = /^\s*(?:import|export)\s+(?!type\s)(?:[\s\S]*?\sfrom\s+)?['"]([^'"]+)['"]/gm;
    for (const m of source.matchAll(re)) specs.push(m[1]);
    return specs;
}

test('no client component reaches the full game catalogue or a whole string catalogue', () => {
    const clients = files(path.join(ROOT, 'src')).filter((f) => /^\s*['"]use client['"]/.test(readFileSync(f, 'utf8')));
    assert.ok(clients.length > 50, 'found the client components');
    const heavy = new Set(HEAVY.map((h) => path.join(ROOT, h)));
    const problems: string[] = [];
    for (const start of clients) {
        const seen = new Map<string, string | null>([[start, null]]);
        const queue = [start];
        while (queue.length) {
            const file = queue.shift()!;
            for (const spec of imports(file)) {
                const next = resolve(file, spec);
                if (!next || seen.has(next)) continue;
                seen.set(next, file);
                if (heavy.has(next)) {
                    const chain: string[] = [];
                    for (let at: string | null | undefined = next; at; at = seen.get(at)) chain.unshift(path.relative(ROOT, at));
                    problems.push(chain.join(' → '));
                } else if (!next.endsWith('.json')) queue.push(next);
            }
        }
    }
    assert.deepEqual(problems, [], `client code imports the catalogue:\n${problems.join('\n')}`);
});

// Doc 114: own-games.ts (names, descriptions, skills of every own game, about 7 kB gzip) weighed on every
// page because playPath lived in it, and each new game added more. These two may read it: neither is part
// of a page's first load (kid-blocked loads when shown; no page draws own-games-row now).
const OWN_GAMES_LAZY = ['src/components/play/kid-blocked.tsx', 'src/components/home/own-games-row.tsx'];

test('no page carries the list of own games: a new game adds nothing to first-load JavaScript (doc 114)', () => {
    const list = path.join(ROOT, 'src/data/own-games.ts');
    const clients = files(path.join(ROOT, 'src')).filter((f) => /^\s*['"]use client['"]/.test(readFileSync(f, 'utf8')) && !OWN_GAMES_LAZY.includes(path.relative(ROOT, f)));
    const problems = new Set<string>();
    for (const start of clients) {
        const seen = new Map<string, string | null>([[start, null]]);
        const queue = [start];
        while (queue.length) {
            const file = queue.shift()!;
            const source = readFileSync(file, 'utf8');
            // The controls table (play-extras.ts) and the games of each subject (education.ts) sit in files the browser
            // does load: the build drops them only while no browser code names them.
            for (const table of ['OWN_GAME_PLAY', 'EDUCATION_GAMES']) {
                if (new RegExp(`import[^;]*\\b${table}\\b`).test(source)) problems.add(`${path.relative(ROOT, file)} imports ${table}`);
            }
            for (const spec of imports(file)) {
                const next = resolve(file, spec);
                if (!next || seen.has(next) || next.endsWith('.json')) continue;
                seen.set(next, file);
                if (next === list) {
                    const chain: string[] = [];
                    for (let at: string | null | undefined = next; at; at = seen.get(at)) chain.unshift(path.relative(ROOT, at));
                    problems.add(chain.join(' → '));
                } else queue.push(next);
            }
        }
    }
    assert.deepEqual([...problems], [], `import from own-game-rules.ts, or get the games in props (own-game-cards.ts):\n${[...problems].join('\n')}`);
});

test('the browser build really swaps the server catalogue for its stub', () => {
    const config = readFileSync(path.join(ROOT, 'next.config.mjs'), 'utf8');
    assert.match(config, /if \(!isServer\)[\s\S]*NormalModuleReplacementPlugin\(\/\[\\\\\/\]i18n\[\\\\\/\]ssr-catalogue[\s\S]*ssr-catalogue-browser\.ts/);
    assert.doesNotMatch(readFileSync(path.join(ROOT, 'src/lib/i18n/ssr-catalogue-browser.ts'), 'utf8'), /^import (?!type)/m);
});

test('the player page and the planet workshop never pull zod (about 15 kB gzip): checks stay on the server', () => {
    // 20/12/2026: sandbox.ts took isGame9kHost from studio/fields.ts, and planet-workshop.tsx took
    // its limits from planet/workshop.ts: each pulled all of zod into a page near its budget.
    const starts = ['src/app/[lang]/play/[id]/play-game-frame.tsx', 'src/app/[lang]/friends/[id]/planet/planet-workshop.tsx'].map((f) => path.join(ROOT, f));
    const seen = new Map<string, string | null>(starts.map((f) => [f, null]));
    const queue = [...starts];
    const problems: string[] = [];
    while (queue.length) {
        const file = queue.shift()!;
        for (const spec of imports(file)) {
            if (spec === 'zod' || spec.startsWith('zod/')) {
                const chain: string[] = [];
                for (let at: string | null | undefined = file; at; at = seen.get(at)) chain.unshift(path.relative(ROOT, at));
                problems.push([...chain, spec].join(' → '));
                continue;
            }
            const next = resolve(file, spec);
            if (!next || seen.has(next) || next.endsWith('.json')) continue;
            seen.set(next, file);
            queue.push(next);
        }
    }
    assert.deepEqual(problems, [], `a light page imports zod:\n${problems.join('\n')}`);
});

test('the address of a game reaches the browser without the list of our own games', () => {
    // 23/12/2026: play-extras.ts took playPath from own-games.ts and every page carried all their descriptions (about 5 kB gzip).
    assert.deepEqual(imports(path.join(ROOT, 'src/data/play-path.ts')), []);
    for (const f of [...files(path.join(ROOT, 'src/components')), ...files(path.join(ROOT, 'src/app/[lang]/chip'))])
        assert.doesNotMatch(readFileSync(f, 'utf8'), /import \{ playPath \} from '@\/src\/data\/own-games'/, `${path.relative(ROOT, f)}: take playPath from play-path.ts`);
});
