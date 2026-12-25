import fs from 'node:fs';
const rows = JSON.parse(fs.readFileSync('candidates.json'));
const GP_MIN = 0.45, GM_MIN = 0.15, NEUTRAL = 0.5, FAMILY_CAP = 25;
const FAMILIES = ['2048', 'mahjong', 'jigsaw', 'sudoku', 'pairs', 'connect', 'bubble', 'hidden', 'merge', 'stunt', 'parking', 'sniper', 'block', 'word', 'quiz', 'trivia', 'coloring', 'dress', 'makeup', 'cooking', 'match', 'tiles', 'tile', 'maze', 'drift', 'moto', 'bike', 'truck', 'basketball', 'soccer', 'football', 'golf', 'archer', 'tank', 'runner', 'jump', 'escape', 'differences', 'spot', 'link', 'flip', 'memory', 'nail', 'hair', 'fashion', 'princess', 'doll', 'cake', 'pizza', 'burger', 'fish', 'snake', 'tetris', 'brick', 'breakout', 'arkanoid', 'pinball', 'billiard', 'pool', 'darts', 'bowling', 'chess', 'checkers', 'domino', 'shooter', 'shooting'];
const family = (t) => { const w = t.toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/); return FAMILIES.find((f) => w.includes(f) || w.includes(f + 's')) ?? null; };
const pass = rows.filter((r) => (r.source === 'gamepix' ? r.score >= GP_MIN : r.source === 'gamemonetize' ? r.score >= GM_MIN : true));
pass.forEach((r) => (r.rank = r.score ?? NEUTRAL));
pass.sort((a, b) => b.rank - a.rank);
const SERIES_CAP = 3;
const seriesKey = (t) => t.toLowerCase().replace(/[^a-z ]+/g, ' ').replace(/\s+/g, ' ').trim();
const ser = {}; let seriesCapped = 0;
const fam = {}; const out = []; let capped = 0;
for (const r of pass) { const k = seriesKey(r.title); ser[k] = (ser[k] || 0) + 1; if (ser[k] > SERIES_CAP) { seriesCapped++; continue; } const f = family(r.title); if (f) { fam[f] = (fam[f] || 0) + 1; if (fam[f] > FAMILY_CAP) { capped++; continue; } } out.push(r); }
console.log('threshold pass', pass.length, 'series-capped', seriesCapped, 'family-capped', capped, 'selected', out.length);
const c = {}; out.forEach((x) => (c[x.category] = (c[x.category] || 0) + 1)); console.log(c);
fs.writeFileSync('selected.json', JSON.stringify(out));
