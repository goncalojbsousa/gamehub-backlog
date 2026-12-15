#!/usr/bin/env node
/**
 * Offline candidate generation — the ai-browser-games operational model:
 * run by a human with keys, results committed, runtime stays key-less.
 *
 * DORMANT in CI: requires OPENROUTER_API_KEY (or TOGETHER_API_KEY). This
 * script is intentionally NOT wired into any workflow — generation is a
 * deliberate act, validation is the automatic one.
 *
 * Usage:
 *   OPENROUTER_API_KEY=… node tools/discovery/scripts/generate.mjs \
 *     --game "nonogram" --model "some/model-id" --count 3
 */
import { writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CANDIDATES_DIR = join(ROOT, 'candidates');

const args = process.argv.slice(2);
const get = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};

const gameIdea = get('game', null);
const model = get('model', 'openrouter/auto');
const count = Number(get('count', '1'));
const apiKey = process.env.OPENROUTER_API_KEY ?? process.env.TOGETHER_API_KEY;

if (!gameIdea) {
  console.error('usage: generate.mjs --game "<idea>" [--model id] [--count n]');
  process.exit(2);
}
if (!apiKey) {
  console.error('No key found. Generation runs offline-by-design: set OPENROUTER_API_KEY (or TOGETHER_API_KEY) when you deliberately want to spend on candidates.');
  process.exit(2);
}

/**
 * The spec mirrors what Game9K actually needs: a self-contained HTTPS
 * embed + honest copy the Portal can score. We ask for metadata only —
 * the hosted play URL comes from the catalogue the game will live in,
 * so a generated candidate can never point players at an unvetted page.
 */
const PROMPT = `You are producing a candidate entry for the Game9K arcade catalogue.
Reply with ONE JSON object only (no fences): { "title", "description", "category", "playUrl", "imageUrl" }.
Game idea: ${gameIdea}.
Rules: category must be one of puzzle|arcade|match3|mahjong|cards|quiz|2048|adventure|platform|shooter|racing|sports|stickman|girls.
description: 25+ words, honest, no "best game ever" hype. playUrl and imageUrl must be https URLs of a real, embeddable browser game you are confident exists. No commentary.`;

const res = await fetch('https://openrouter.ai/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    authorization: `Bearer ${apiKey}`,
    'content-type': 'application/json',
  },
  body: JSON.stringify({
    model,
    messages: [{ role: 'user', content: PROMPT }],
    temperature: 0.7,
  }),
});

if (!res.ok) {
  console.error(`provider error ${res.status}: ${await res.text()}`);
  process.exit(1);
}

const body = await res.json();
const raw = body.choices?.[0]?.message?.content ?? '';
const usage = body.usage ?? {};

let parsed;
try {
  const jsonText = raw.replace(/^```(?:json)?/i, '').replace(/```$/, '').trim();
  parsed = JSON.parse(jsonText);
} catch {
  console.error('model did not return parseable JSON — nothing committed:');
  console.error(raw.slice(0, 500));
  process.exit(1);
}

const slug = String(parsed.title ?? gameIdea)
  .toLowerCase()
  .normalize('NFD')
  .replace(/[̀-ͯ]/g, '')
  .replace(/[^a-z0-9]+/g, '-')
  .replace(/^-|-$/g, '')
  .slice(0, 48);

const entry = {
  source: 'openrouter',
  model,
  generatedAt: new Date().toISOString().slice(0, 10),
  usage: {
    promptTokens: usage.prompt_tokens ?? null,
    completionTokens: usage.completion_tokens ?? null,
    // Estimate only — same honesty rule as ai-browser-games cost tables.
    estimatedCostUsd: null,
  },
  games: [
    {
      id: slug,
      title: parsed.title,
      description: parsed.description,
      category: parsed.category,
      image: parsed.imageUrl,
      url: parsed.playUrl,
    },
  ],
};

await mkdir(CANDIDATES_DIR, { recursive: true });
const out = join(CANDIDATES_DIR, `${slug}.json`);
await writeFile(out, `${JSON.stringify(entry, null, 2)}\n`, 'utf8');
console.log(`wrote ${out} — now run: node tools/discovery/scripts/validate.mjs`);
