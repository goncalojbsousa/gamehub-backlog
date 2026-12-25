import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gamesHref } from '../../src/lib/shelves/games-route';
import { GAMES_REWRITES, LANG_CODES } from '../../next.config.mjs';
import { localeCodes } from '../../src/constants/locales';

type Rule = { source: string; has: { key: string; value: string }[]; missing: { key: string }[]; destination: string };

/** The first rule that matches, as Next.js picks it (an empty value counts as missing); null means no route (404). */
function rewrite(query: string): string | null {
    const q = new URLSearchParams(query);
    for (const rule of GAMES_REWRITES as Rule[]) {
        if (rule.missing.some((m) => q.get(m.key))) continue;
        const groups: Record<string, string> = {};
        const ok = rule.has.every((h) => {
            const v = q.get(h.key);
            const m = v === null ? null : new RegExp(`^${h.value}$`).exec(v);
            if (m?.groups) Object.assign(groups, m.groups);
            return Boolean(m);
        });
        // Every rule keeps the language segment the middleware put in front (doc 52).
        if (ok) return rule.destination.replace(/^\/:lang/, '').replace(/:(\w+)/g, (_, k) => groups[k]);
    }
    return null;
}

test('/games queries map to one cached route each', () => {
    assert.equal(rewrite(''), '/games/v/category/q/1');
    assert.equal(rewrite('page=2'), '/games/v/category/q/2');
    assert.equal(rewrite('category=puzzle'), '/games/v/category.puzzle/q/1');
    assert.equal(rewrite('category=puzzle&page=2&sort=new'), '/games/v/category.puzzle/new/2');
    assert.equal(rewrite('shelf=quick&category=puzzle'), '/games/v/shelf.quick/q/1');
    assert.equal(rewrite('category=puzzle&page=abc'), '/games/v/category.puzzle/q/1');
    assert.equal(rewrite('category=puzzle&page=-3'), '/games/v/category.puzzle/q/1');
    assert.equal(rewrite('category=puzzle&utm_source=zalo'), '/games/v/category.puzzle/q/1');
    assert.equal(rewrite('category='), '/games/v/category/q/1');
});

test('a list that cannot exist is a 404, as before', () => {
    assert.equal(rewrite('category=../../admin'), null);
    assert.equal(rewrite('shelf=No Such'), null);
});

test('the public address round-trips', () => {
    assert.equal(gamesHref({ category: 'puzzle' }, 'q', 1), '/games?category=puzzle');
    assert.equal(gamesHref({ shelf: 'quick' }, 'new', 3), '/games?shelf=quick&sort=new&page=3');
});

test('every language has the same /games routes (the middleware serves Vietnamese from /vi/games)', () => {
    assert.deepEqual([...LANG_CODES].sort(), [...localeCodes].sort());
    for (const rule of GAMES_REWRITES as Rule[]) {
        assert.match(rule.source, /^\/:lang\((\w+\|)+\w+\)\/games$/);
        for (const code of localeCodes) assert.ok(rule.source.includes(code), `${rule.source} ${code}`);
        assert.match(rule.destination, /^\/:lang\/games\/v\//);
    }
});
