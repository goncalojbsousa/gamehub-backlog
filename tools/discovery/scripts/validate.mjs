#!/usr/bin/env node
/**
 * Validates every candidates/*.json against the discovery schema AND the
 * Game9K Portal's five curation criteria (mirrors
 * src/lib/playgroundCuration.ts — keep the thresholds in sync):
 *   c1 profile: title + description ≥12 words
 *   c2 axis:    title/description/category match a skill or virtue keyword
 *   c3 image:   https://
 *   c4 embed:   https://
 *   c5 detail:  description ≥25 words
 * Verdict bar: ≥4/5, same as /playground.
 *
 * Exit 1 on any failure so CI blocks the push.
 */
import { readdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CANDIDATES_DIR = join(ROOT, 'candidates');

const CATEGORIES = new Set([
  'puzzle', 'arcade', 'match3', 'mahjong', 'cards', 'quiz', '2048',
  'adventure', 'platform', 'shooter', 'racing', 'sports', 'stickman', 'girls',
]);

/** Same needles as SKILL_KEYWORDS / VIRTUE_KEYWORDS in gamePlan.ts (ASCII folds). */
const KEYWORDS = [
  'so hoc', 'toan hoc', 'cuu chuong', 'tinh nham', 'number', 'math', 'calculat', 'counting', '2048',
  'giai do', 'logic', 'puzzle', 'brain', 'reason', 'strateg', 'riddle',
  'chu cai', 'ngon ngu', 'spelling', 'reading', 'writing', 'alphabet', 'vocab', 'english', 'tieng anh', 'word',
  'khoa hoc', 'vu tru', 'science', 'space', 'physics', 'nature',
  'tap trung', 'focus', 'attention', 'kien nhan', 'patience', 'sang tao', 'creative', 'drawing', 'paint',
  'bo nho', 'memory', 'chia se', 'sharing', 'ban be', 'teamwork', 'family', 'binh an', 'peace',
  'lang nghe', 'listen', 'can dam', 'courage', 'tha thu', 'forgive',
];

const fold = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const words = (s) => s.trim().split(/\s+/).filter(Boolean).length;

function checkGame(game) {
  const errors = [];
  if (!game.id || !/^[a-z0-9-]+$/.test(game.id)) errors.push('id must be a URL-safe slug');
  if (!game.title || !game.title.trim()) errors.push('title required');
  if (!CATEGORIES.has(game.category)) errors.push(`category "${game.category}" not in the 14 arcade ids`);
  if (!game.image?.startsWith('https://')) errors.push('image must be https:// (Portal c3)');
  if (!game.url?.startsWith('https://')) errors.push('url must be https:// (Portal c4)');

  const descWords = words(game.description ?? '');
  if (descWords < 12) errors.push(`description has ${descWords} words, needs ≥12 (Portal c1)`);

  const haystack = fold(`${game.title ?? ''} ${game.description ?? ''} ${game.category ?? ''}`);
  const hasAxis = KEYWORDS.some((k) => haystack.includes(k));
  if (!hasAxis) errors.push('no skill/virtue keyword matched (Portal c2)');

  const passed = [descWords >= 12, hasAxis, game.image?.startsWith('https://'), game.url?.startsWith('https://'), descWords >= 25]
    .filter(Boolean).length;
  if (passed < 4) errors.push(`Portal verdict ${passed}/5 — below the ≥4 bar`);

  return errors;
}

const files = (await readdir(CANDIDATES_DIR)).filter((f) => f.endsWith('.json')).sort();
if (files.length === 0) {
  console.log('discover/validate: no candidate files yet — nothing to validate.');
  process.exit(0);
}

let failures = 0;
let games = 0;
for (const file of files) {
  let data;
  try {
    data = JSON.parse(await readFile(join(CANDIDATES_DIR, file), 'utf8'));
  } catch (err) {
    console.error(`✗ ${file}: invalid JSON — ${err.message}`);
    failures += 1;
    continue;
  }
  if (!Array.isArray(data.games) || !data.source) {
    console.error(`✗ ${file}: must have { source, games: [...] }`);
    failures += 1;
    continue;
  }
  const seen = new Set();
  let fileFailures = 0;
  for (const game of data.games) {
    games += 1;
    const errors = checkGame(game);
    if (seen.has(game.id)) errors.push('duplicate id within file');
    seen.add(game.id);
    if (errors.length) {
      failures += 1;
      fileFailures += 1;
      console.error(`✗ ${file} › ${game.id ?? '?'}:`);
      for (const e of errors) console.error(`    - ${e}`);
    }
  }
  if (fileFailures === 0) console.log(`✓ ${file}: ${data.games.length} game(s)`);
  else console.error(`✗ ${file}: ${fileFailures} of ${data.games.length} game(s) failed`);
}

console.log(`\ndiscovery/validate: ${files.length} file(s), ${games} game(s), ${failures} failure(s)`);
process.exit(failures ? 1 : 0);
