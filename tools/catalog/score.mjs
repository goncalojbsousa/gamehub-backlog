import fs from 'node:fs';
import { BLOCK } from './block.mjs';
const raw = JSON.parse(fs.readFileSync('raw.json'));
const existing = JSON.parse(fs.readFileSync(process.env.CATALOG ?? 'src/data/playcombo-games.json'));
const gp = []; for (const f of fs.readdirSync('gp')) gp.push(...JSON.parse(fs.readFileSync('gp/' + f)).items);
const gpNs = new Map(gp.map((x) => [x.namespace, x]));
const gm = {}; for (const f of fs.readdirSync('gm')) { const k = f.split('-')[0]; gm[k] = (gm[k] || []).concat(JSON.parse(fs.readFileSync('gm/' + f))); }
const gmInfo = new Map();
for (const k of ['mostplayed', 'bestgames', 'newest']) gm[k].forEach((x, i) => { const h = x.url.split('/')[3]; const e = gmInfo.get(h) || { g: x }; e[k] = i; gmInfo.set(h, e); });
const N_MP = gm.mostplayed.length, N_BG = gm.bestgames.length;

const decode = (s) => s.replace(/&amp;/g, '&').replace(/&mdash;/g, '—').replace(/&ndash;/g, '–').replace(/&hellip;/g, '…').replace(/&rsquo;|&#039;|&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&nbsp;/g, ' ').replace(/\\"/g, '"').replace(/\\\//g, '/').trim();
const norm = (t) => decode(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

const PAGE = { '2048.html': '2048', 'Giochi shooting.html': 'shooter', 'Stickman.html': 'stickman', 'arcade.html': 'arcade', 'avventura.html': 'adventure', 'corse.html': 'racing', 'girls.html': 'girls', 'mahjong.html': 'mahjong', 'match-3.html': 'match3', 'platform.html': 'platform', 'puzzle.html': 'puzzle', 'quizzzz!.html': 'quiz', 'sparabolle.html': 'match3', 'sport.html': 'sports', 'super bubble shoots.html': 'match3', 'carte e memori.html': 'memory' };
const LABEL = { arcade: 'arcade', memory: 'memory', trivia: 'quiz', 'match-3': 'match3', platformer: 'platform', sports: 'sports', soccer: 'sports', stickman: 'stickman', girls: 'girls', puzzle: 'puzzle', racing: 'racing', mahjong: 'mahjong', '2048': '2048', adventure: 'adventure', shooting: 'shooter' };
function category(g) {
  if (g.file === 'home.html' || g.file === 'index.html') return LABEL[g.categoria.toLowerCase()] ?? null;
  const c = PAGE[g.file];
  if (c === 'memory') return /memory|puzzle|match/i.test(g.categoria) ? 'memory' : null;
  return c ?? null;
}

function blocked(text) { for (const [why, re] of BLOCK) if (re.test(text)) return why; return null; }

const exUrl = new Set(existing.map((x) => x.url)), exTitle = new Set(existing.map((x) => norm(x.title)));
const seenUrl = new Set(), seenTitle = new Set();
const rows = [], dropped = {};
const drop = (why) => (dropped[why] = (dropped[why] || 0) + 1);
for (const g of raw) {
  if (seenUrl.has(g.url)) continue; seenUrl.add(g.url);
  if (exUrl.has(g.url)) { drop('already in catalogue'); continue; }
  if (g.file === 'Giochi .io.html' || g.file === 'Giochi multiplayer.html') { drop('online multiplayer'); continue; }
  const cat = category(g); if (!cat) { drop('no category / card'); continue; }
  let host; try { host = new URL(g.url).hostname; } catch { drop('bad url'); continue; }
  const title = decode(g.title), description = decode(g.description);
  const t = norm(title); if (exTitle.has(t) || seenTitle.has(t)) { drop('duplicate title'); continue; }
  let source = null, score = null, tags = '';
  if (host === 'play.gamepix.com') {
    const f = gpNs.get(g.url.split('/')[3]); if (!f) { drop('gone from distributor'); continue; }
    source = 'gamepix'; score = f.quality_score;
  } else if (host === 'html5.gamemonetize.co') {
    const f = gmInfo.get(g.url.split('/')[3]); if (!f) { drop('gone from distributor'); continue; }
    source = 'gamemonetize'; tags = f.g.tags || '';
    const mp = f.mostplayed === undefined ? 0 : 1 - f.mostplayed / N_MP;
    const bg = f.bestgames === undefined ? 0 : 1 - f.bestgames / N_BG;
    score = 0.6 * mp + 0.4 * bg;
  } else if (host === 'cdn.htmlgames.com') { source = 'htmlgames'; score = null; }
  else { drop('other host'); continue; }
  const why = blocked(`${title} ${description} ${tags}`); if (why) { drop(why); continue; }
  if (!g.image || description.length < 60) { drop('thin listing'); continue; }
  seenTitle.add(t);
  rows.push({ title, url: g.url, image: g.image, description, category: cat, source, score, tags });
}
console.log('dropped', dropped);
const by = {}; for (const r of rows) { const k = r.source; (by[k] ||= []).push(r.score); }
for (const [k, v] of Object.entries(by)) { const s = v.filter((x) => x !== null).sort((a, b) => a - b); console.log(k, v.length, s.length ? [.25, .5, .75, .9].map((p) => s[Math.floor(p * s.length)].toFixed(2)).join(' ') : ''); }
fs.writeFileSync('candidates.json', JSON.stringify(rows));
