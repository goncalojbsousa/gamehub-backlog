// Writes src/data/play-ids.json: every id a /play/<id> address can open
// without the database (the whole catalogue file, removed games included, and
// the own games' public addresses). The middleware answers a real 404 for any
// other id before the page starts streaming (soft-404 fix, 19/12/2026).
// Studio games ("st-xxxxxxxx") come from the database and always pass.
//
// Run after changing the catalogue:  node --import tsx tools/catalog/write-play-ids.mjs
// tests/player/play-ids.test.ts fails while the file is out of date.
import { writeFileSync } from 'node:fs';
import { allPlayComboGames } from '../../src/data/playcombo-games.ts';
import { publicPlaySlugs } from '../../src/data/own-games.ts';

const ids = [...new Set([...allPlayComboGames.map((g) => g.id), ...publicPlaySlugs()])].sort();
writeFileSync(new URL('../../src/data/play-ids.json', import.meta.url), JSON.stringify(ids) + '\n');
console.log(`play-ids.json: ${ids.length} ids`);
