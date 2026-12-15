// Writes the GameCuration seed for games appended to the catalogue after index
// FROM (the catalogue length before the import). Usage:
//   node tools/catalog/migration.mjs src/data/playcombo-games.json 444 out.sql
import fs from 'node:fs';
const [, , catalogPath, from, out] = process.argv;
const added = JSON.parse(fs.readFileSync(catalogPath)).slice(Number(from));
const SK = { puzzle: ['LOGIC', null], '2048': ['LOGIC', 'MATH'], mahjong: ['MEMORY', 'LOGIC'], match3: ['LOGIC', 'MEMORY'], quiz: ['LANGUAGE', 'MEMORY'], shooter: ['REFLEX', null], stickman: ['REFLEX', null], arcade: ['REFLEX', null], racing: ['REFLEX', null], sports: ['REFLEX', null], platform: ['REFLEX', 'LOGIC'], adventure: ['REFLEX', 'LOGIC'], girls: ['CREATIVITY', null] };
const by = {};
for (const g of added) (by[g.category] ||= []).push(g.id);
const q = (s) => (s === null ? 'NULL' : `'${s}'`);
const parts = Object.entries(by).map(([c, ids]) => `  SELECT unnest(ARRAY[${ids.map((i) => `'${i}'`).join(',')}]) AS slug, ${q(c === 'shooter' ? '12+' : 'ALL')} AS age, ${q(SK[c][0])} AS primary_skill, ${q(SK[c][1])}::varchar AS secondary_skill`);
fs.writeFileSync(out, `-- Catalogue import 15/12/2026: ${added.length} games from the giochi-playcombo
-- source pages, chosen by tools/catalog (distributor quality, safety filters,
-- live embed). Every new game starts as TRIAL ("Đang thử"): the nightly Q
-- decides whether it stays. Shooters carry 12+. Admin edits are never overwritten.
INSERT INTO "GameCuration" ("gameSlug", "shelf", "ageRating", "primarySkill", "secondarySkill")
SELECT slug, 'TRIAL', age, primary_skill, secondary_skill FROM (
${parts.join('\n  UNION ALL\n')}
) t
ON CONFLICT ("gameSlug") DO NOTHING;
`);
console.log('games', added.length);
