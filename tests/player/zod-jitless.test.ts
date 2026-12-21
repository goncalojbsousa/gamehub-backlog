// Owner 21/12/2026: the browser console showed "Evaluating a string as JavaScript
// violates the following Content Security Policy directive ... 'unsafe-eval'" from
// the chunk that holds Zod. Zod 4 probes `new Function("")` when a schema is made;
// src/lib/zod-jitless.ts turns its fast parser off in the browser so it never probes.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

test('in the browser, making and using a schema never tries eval', async () => {
    const g = globalThis as Record<string, unknown>;
    const Real = Function;
    let probes = 0;
    g.window = {};
    g.Function = new Proxy(Real, {
        construct(target, args) {
            probes += 1;
            return Reflect.construct(target, args);
        },
    });
    try {
        await import('../../src/lib/zod-jitless');
        // The same module instance the file above configured (tsx loads it as CommonJS; webpack, as ESM).
        const { z } = createRequire(import.meta.url)('zod') as typeof import('zod');
        const schema = z.object({ a: z.string(), n: z.number().int() });
        assert.deepEqual(schema.parse({ a: 'x', n: 2 }), { a: 'x', n: 2 });
        assert.equal(schema.safeParse({ a: 1 }).success, false);
        assert.equal(probes, 0, 'no new Function() in the browser');

        // The spy works: with the fast parser back on, Zod probes at once.
        z.config({ jitless: false });
        z.object({ b: z.string() }).parse({ b: 'y' });
        assert.ok(probes > 0, 'control: Zod probes when allowed to');
    } finally {
        g.Function = Real;
        delete g.window;
    }
});

test('every module that makes a Zod schema outside the API routes turns the probe off first', () => {
    const offenders: string[] = [];
    const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
            const p = path.join(dir, name);
            if (statSync(p).isDirectory()) {
                // API routes run only on the server.
                if (p === path.join('src', 'app', 'api')) continue;
                walk(p);
            } else if (/\.(ts|tsx)$/.test(name)) {
                const src = readFileSync(p, 'utf8');
                const zod = src.search(/^import (?!type )[^;]*from ['"]zod(\/[^'"]*)?['"]/m);
                if (zod < 0 || p === path.join('src', 'lib', 'zod-jitless.ts')) continue;
                const off = src.indexOf("import '@/src/lib/zod-jitless';");
                if (off < 0 || off > zod) offenders.push(p);
            }
        }
    };
    walk('src');
    assert.deepEqual(offenders, []);
});
