#!/usr/bin/env node
/**
 * Chooses the games Game9K puts forward: few and good, not everything there is.
 *
 *   node --import tsx tools/catalog/curate.mjs <cache-dir> [--write]
 *
 * 1. GamePix publishes a quality order of its whole catalogue. Only its top 5%
 *    is considered (top 10% for brain games, which are fewer), plus the GamePix
 *    games already here.
 * 2. That order can be pushed up by a handful of votes, so each game is judged
 *    again on its real numbers: the lower bound of its share of likes, and
 *    GamePix's engagement ranking. Games with few plays, or far more votes than
 *    plays, are left out.
 * 3. Out: anything not made for phones, gambling and card games, guns, gore,
 *    horror, copied brands, online chat or play with strangers.
 * 4. Every title, description and cover left is looked at (LEAVE_OUT), and the
 *    classic brain games of HTMLGames are picked the same way (HAND_PICKED):
 *    that publisher gives no numbers. GameMonetize gives none either, so none of its games is in.
 * 5. Racing and action without gore chosen by hand on 17/12/2026 (ACTION_RACING) are kept as they are.
 *
 * Writes src/data/selection.json (ids, best first), src/data/player-votes.json
 * (share of likes and number of votes, shown on the cards) and appends new games to
 * src/data/playcombo-games.json. Downloads are kept in <cache-dir>. Nothing is
 * deleted: a game that is not selected still opens from its own link.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { BLOCK } from './block.mjs';
import { ACTION_RACING, HAND_PICKED, HARSH_TAGS, HARSH_TITLE, KEEP, LEAVE_OUT, RECATEGORISE } from './editorial.mjs';

const [cache, flag] = process.argv.slice(2);
if (!cache) throw new Error('usage: curate.mjs <cache-dir> [--write]');
const JSON_PATH = 'src/data/playcombo-games.json';
const SID = 'NNO65';
const HTMLGAMES_FEED = 'https://www.htmlgames.com/rss/games.php?json';
const TOP = 0.05;
const TOP_BRAIN = 0.1;
const MIN_SCORE = 0.7;
const MIN_SCORE_BRAIN = 0.6;
const MIN_VOTES = 60;
const MIN_PLAYS = 40;
const BRAIN = new Set(['memory', 'quiz', '2048', 'match3', 'puzzle']);
const GONE = new Set(['cards', 'mahjong', 'shooter']);

const TODAY = new Date().toISOString().slice(0, 10);

const folder = (url) => url.split('/')[3].toLowerCase();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
async function cached(file, url) {
    const path = `${cache}/${file}`;
    if (existsSync(path)) return JSON.parse(readFileSync(path, 'utf8'));
    await sleep(300);
    const res = await fetch(url, { signal: AbortSignal.timeout(20_000) });
    if (!res.ok && res.status !== 403 && res.status !== 404) throw new Error(`${res.status} ${url}`);
    const data = res.ok ? await res.json() : null;
    writeFileSync(path, JSON.stringify(data));
    return data;
}

/** Our category: the first match over the publisher's category, then its tags. */
const CATEGORY = [
    ['memory', ['memory']],
    ['2048', ['2048']],
    ['match3', ['match-3', 'bubble-shooter', 'jewel', 'bejeweled']],
    ['quiz', ['trivia', 'math', 'word', 'educational', 'quiz']],
    ['sports', ['sports', 'soccer', 'basketball', 'golf', 'tennis', 'football', 'bowling', 'cricket', 'archery', 'baseball', 'hockey', 'pool']],
    ['racing', ['racing', 'driving', 'car', 'drifting', 'bike', 'dirt-bike', 'truck', 'parking', 'offroad']],
    ['girls', ['games-for-girls', 'dress-up', 'fashion', 'makeup', 'hair-salon', 'cooking']],
    ['puzzle', ['puzzle', 'brain', 'block', 'hidden-object', 'board', 'chess', 'checkers', 'jigsaw-puzzles', 'escape', 'tetris']],
    ['platform', ['platformer', 'runner', 'parkour', 'jumping', 'mario']],
    ['adventure', ['adventure', 'survival', 'rpg', 'farming', 'simulation', 'management', 'tycoon', 'building', 'city-building']],
];
const categoryOf = (main, tags) => (CATEGORY.find(([, names]) => names.includes(main)) ?? CATEGORY.find(([, names]) => names.some((n) => tags.includes(n))))?.[0] ?? 'arcade';

/** Lower end of the 95% interval of the share of likes: few votes score low. */
function wilson(up, down) {
    const n = up + down;
    if (!n) return 0;
    const p = up / n;
    const z = 1.96;
    return (p + (z * z) / (2 * n) - z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / (1 + (z * z) / n);
}

mkdirSync(`${cache}/gp`, { recursive: true });
mkdirSync(`${cache}/api`, { recursive: true });
const all = JSON.parse(readFileSync(JSON_PATH, 'utf8'));
const ours = new Map(all.filter((g) => g.url.includes('play.gamepix.com')).map((g) => [g.url.split('/')[3], g]));

const feed = [];
for (let page = 1, last = 1; page <= last; page++) {
    const data = await cached(`gp/${page}.json`, `https://feeds.gamepix.com/v2/json?order=quality&sid=${SID}&pagination=96&page=${page}`);
    last = Number(new URL(data.last_page_url).searchParams.get('page'));
    feed.push(...data.items);
}
const scores = feed.map((g) => g.quality_score).sort((a, b) => b - a);
const floor = scores[Math.floor(scores.length * TOP)];
const floorBrain = scores[Math.floor(scores.length * TOP_BRAIN)];
const listed = new Map(feed.map((g) => [g.namespace, g]));
const pool = new Set(ours.keys());
for (const g of feed) if (g.quality_score >= (BRAIN.has(categoryOf(g.category, [])) ? floorBrain : floor)) pool.add(g.namespace);

const out = {};
const drop = (why) => void (out[why] = (out[why] ?? 0) + 1);
const picked = [];
const actionRacing = new Set(ACTION_RACING.map(([, ns]) => ns));
for (const ns of pool) {
    if (actionRacing.has(ns)) continue; // ACTION_RACING, added below
    const mine = ours.get(ns);
    if (mine && GONE.has(mine.category)) { drop('category'); continue; }
    const a = await cached(`api/${ns}.json`, `https://api.gamepix.com/v3/games/ns/${ns}`);
    if (!a || a.status !== 'live') { drop('gone'); continue; }
    const title = a.title.replace(/\s+/g, ' ').trim();
    const tags = (a.tags ?? []).map((t) => t.tagNamespace);
    const main = listed.get(ns)?.category ?? '';
    const description = (mine?.description || listed.get(ns)?.description || a.description || '').replace(/\s+/g, ' ').trim();
    const up = (a.mobileUpVote ?? 0) + (a.desktopUpVote ?? 0);
    const down = (a.mobileDownVote ?? 0) + (a.desktopDownVote ?? 0);
    const plays = a.playTotal ?? 0;
    const category = RECATEGORISE[ns] ?? (mine ? (mine.category === 'stickman' ? categoryOf(main, tags) : mine.category) : categoryOf(main, tags));
    const official = a.authorUsername === 'zeptolab'; // Cut the Rope and friends, from their own maker
    if (!a.mobileFriendly) { drop('not for phones'); continue; }
    if (!official && BLOCK.some(([, re]) => re.test(`${title} ${description}`))) { drop('blocked words'); continue; }
    if (!KEEP.has(ns) && (HARSH_TITLE.test(title) || [main, ...tags].some((t) => HARSH_TAGS.has(t)))) { drop('harsh or online'); continue; }
    if (up + down < MIN_VOTES || plays < MIN_PLAYS || (up > plays * 3 && plays < 400)) { drop('no solid numbers'); continue; }
    if (description.length < 40) { drop('no description'); continue; }
    const score = 0.5 * wilson(up, down) + 0.5 * (a.scoreRanking ?? 0);
    if (score < (BRAIN.has(category) ? MIN_SCORE_BRAIN : MIN_SCORE)) { drop('score'); continue; }
    if (LEAVE_OUT.has(ns)) { drop('read and left out'); continue; }
    picked.push({ ns, score, votes: [Math.round((100 * up) / (up + down)), up + down], game: mine ?? { id: ns, title, url: `https://play.gamepix.com/${ns}/embed?sid=${SID}`, image: `https://img.gamepix.com/games/${ns}/icon/${ns}.png?w=105`, description, category, added: TODAY }, isNew: !mine });
}
picked.sort((x, y) => y.score - x.score);

for (const g of all) g.category = RECATEGORISE[g.url.includes('play.gamepix.com') ? g.url.split('/')[3] : g.id] ?? g.category;
// The 120 px icons of HTMLGames look blurred on a card; the publisher also serves 500 px covers.
const covers = new Map((await cached('hg.json', HTMLGAMES_FEED)).map((g) => [folder(g.url), g.thumb5 ?? g.thumb3]));
for (const g of all) if (HAND_PICKED.includes(g.id)) g.image = covers.get(folder(g.url)) ?? g.image;
const byId = new Map(all.map((g) => [g.id, g]));
for (const id of [...HAND_PICKED, ...ACTION_RACING.map(([id]) => id)]) if (!byId.has(id)) throw new Error(`hand-picked game not in the catalogue: ${id}`);
for (const [id, , category] of ACTION_RACING) byId.get(id).category = category;
const taken = new Set(all.map((g) => g.id));
for (const p of picked) if (p.isNew && taken.has(p.game.id)) p.game.id = `${p.game.id}-gp`;
// Hand-picked games have no number: they are spread evenly through the order.
const order = picked.map((p, i) => [p.game.id, i / picked.length]).concat(HAND_PICKED.map((id, i) => [id, (i + 0.5) / HAND_PICKED.length]), ACTION_RACING.map(([id], i) => [id, (i + 0.5) / ACTION_RACING.length])).sort((x, y) => x[1] - y[1]).map(([id]) => id);

const count = {};
for (const id of order) { const c = (byId.get(id) ?? picked.find((p) => p.game.id === id).game).category; count[c] = (count[c] ?? 0) + 1; }
console.log({ catalogue: feed.length, considered: pool.size, left: out, selected: order.length, new: picked.filter((p) => p.isNew).length, count });
if (flag === '--write') {
    const rows = [...all, ...picked.filter((p) => p.isNew).map((p) => p.game)];
    const line = (g) => `  {${Object.entries(g).map(([k, v]) => `${JSON.stringify(k)}: ${JSON.stringify(v)}`).join(', ')}}`;
    writeFileSync(JSON_PATH, `[\n${rows.map(line).join(',\n')}\n]\n`);
    writeFileSync('src/data/player-votes.json', `{\n${picked.map((p) => ` ${JSON.stringify(p.game.id)}: ${JSON.stringify(p.votes)}`).join(',\n')}\n}\n`);
    writeFileSync('src/data/selection.json', `${JSON.stringify(order, null, 1)}\n`);
}
