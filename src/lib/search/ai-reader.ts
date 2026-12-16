import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod/v4';
import { ASK_VALUES, type Ask, type AskValue, type Skill } from './ask';

/**
 * Optional: Claude reads the chat message when an API key is configured, so
 * slang, typos and long sentences ("chán quá có game nào chơi lúc nghỉ trưa
 * ko") are understood in any language. The model only *reads*: it returns the
 * same values `ask.ts` produces, plus one friendly line. Games are still
 * picked by `finder.ts` from the selection, so it cannot invent a game.
 *
 * Off when no key is set, and every failure (timeout, rate limit, refusal,
 * bad output) falls back to the word reader: the chat never waits on it.
 *
 * Model: `FINDER_MODEL`, default `claude-opus-5-5` at low effort. For the
 * lowest latency and cost on phones, `claude-haiku-5-5` is the one to try.
 */

const MODEL = process.env.FINDER_MODEL || 'claude-opus-5-5';
const TIMEOUT_MS = Number(process.env.FINDER_TIMEOUT_MS) || 6000;

export const aiEnabled = (): boolean => Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN) && process.env.FINDER_AI !== 'off';

const Reading = z.object({
    values: z.array(z.enum(ASK_VALUES as unknown as [AskValue, ...AskValue[]])),
    age: z.number().int().nullable(),
    topic: z.string(),
    reply: z.string(),
});

const SYSTEM = `You help players of Game9K, a hand-picked portal of free browser games for families, find a game to play. You read one chat message and return JSON.

values: only what the message says or clearly implies, from this list:
- mood.chill: wants something calm, relaxing, cozy, low-stress
- mood.thrill: wants something fast, intense, exciting, action
- time.short: has only a few minutes (10 or fewer), a break, waiting
- time.long: has a long time, an evening, a weekend, wants many levels
- company.two: two people playing on one device, with a friend, sibling, partner
- company.kid: for a child, or a parent choosing for a child
- skill.MEMORY, skill.LOGIC, skill.MATH, skill.LANGUAGE (words, English, spelling), skill.REFLEX, skill.CREATIVITY (dress-up, decorating, drawing, cooking)
- path.on: asks for a plan, a step-by-step session, a learning path, practice over time
At most one value per facet (mood, time, company, skill). An empty list is fine.

age: the child's or player's age when the message states one, else null.

topic: a theme or kind of game the message names that is not covered by the values, as 1 to 3 short English words that could appear in a game title (examples: "racing", "soccer", "cat", "cooking", "christmas", "chess"). Empty string when there is none. Never a game the message does not mention.

reply: one or two short, warm sentences in the language of the message, like a friendly gamer friend, saying what you understood. Do not name or promise specific games; the games are shown under your reply. No emoji. If the message is not about choosing a game, gently say you can only help pick games here. Game9K has no betting, casino or card gambling games: if asked for one, say so kindly and suggest a calm or a brain game instead. Never ask for personal details.`;

let client: Anthropic | null = null;

export interface AiReading {
    read: Ask;
    reply: string;
}

/** Reads `message` with Claude; null when off, slow, or anything goes wrong. */
export async function aiRead(message: string): Promise<AiReading | null> {
    if (!aiEnabled()) return null;
    client ??= new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });
    try {
        const response = await client.messages.parse({
            model: MODEL,
            max_tokens: 1024,
            output_config: { effort: 'low', format: zodOutputFormat(Reading) },
            system: SYSTEM,
            messages: [{ role: 'user', content: message.slice(0, 200) }],
        });
        if (response.stop_reason === 'refusal' || !response.parsed_output) return null;
        const out = response.parsed_output;

        const read: Ask = { mood: null, time: null, company: null, age: null, skill: null, path: false, rest: '' };
        for (const v of out.values) {
            const [facet, value] = v.split('.');
            if (facet === 'mood' && !read.mood) read.mood = value as Ask['mood'];
            else if (facet === 'time' && !read.time) read.time = value as Ask['time'];
            else if (facet === 'company' && !read.company) read.company = value as Ask['company'];
            else if (facet === 'skill' && !read.skill) read.skill = value as Skill;
            else if (facet === 'path') read.path = true;
        }
        if (out.age !== null && out.age >= 2 && out.age <= 17) read.age = out.age;
        read.rest = out.topic.replace(/[^\p{L}\p{N} ]+/gu, ' ').trim().slice(0, 40);
        return { read, reply: out.reply.trim().slice(0, 280) };
    } catch (error) {
        if (error instanceof Anthropic.RateLimitError) console.warn('[finder] model rate limited; word reader used');
        else if (error instanceof Anthropic.APIError) console.warn(`[finder] model error ${error.status}; word reader used`);
        else console.warn('[finder] model unavailable; word reader used');
        return null;
    }
}
