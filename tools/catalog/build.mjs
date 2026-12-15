import fs from 'node:fs';
import crypto from 'node:crypto';
const [,, catalogPath, selectedPath] = process.argv;
const catalog = JSON.parse(fs.readFileSync(catalogPath));
const selected = JSON.parse(fs.readFileSync(selectedPath));
const taken = new Set(catalog.map((g) => g.id));
const slug = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '');
const ORDER = ['puzzle', 'arcade', 'match3', 'mahjong', 'quiz', '2048', 'adventure', 'platform', 'shooter', 'racing', 'sports', 'stickman', 'girls'];
selected.sort((a, b) => ORDER.indexOf(a.category) - ORDER.indexOf(b.category) || b.rank - a.rank);
// eslint-disable-next-line no-unused-vars
const SKILLS = { puzzle: ['LOGIC', null], '2048': ['LOGIC', 'MATH'], mahjong: ['MEMORY', 'LOGIC'], match3: ['LOGIC', 'MEMORY'], quiz: ['LANGUAGE', 'MEMORY'], shooter: ['REFLEX', null], stickman: ['REFLEX', null], arcade: ['REFLEX', null], racing: ['REFLEX', null], sports: ['REFLEX', null], platform: ['REFLEX', 'LOGIC'], adventure: ['REFLEX', 'LOGIC'], girls: ['CREATIVITY', null] };
const added = [];
for (const r of selected) {
  let id = slug(r.title) || 'game';
  if (taken.has(id)) { let n = 2; while (taken.has(`${id}-${n}`)) n++; id = `${id}-${n}`; }
  taken.add(id);
  added.push({ id, title: r.title, url: r.url, image: r.image, description: r.description, category: r.category });
}
const line = (g) => '  {' + Object.entries(g).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
fs.writeFileSync(catalogPath, '[\n' + [...catalog, ...added].map(line).join(',\n') + '\n]\n');
console.log('added', added.length, 'total', catalog.length + added.length);
