import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import { z } from 'zod/v4';
import { ASK_VALUES, emptyAsk, type Ask, type AskValue, type Genre, type Skill } from './ask';
import { modelFor, type Provider } from './finder-model';

/**
 * Optional: a language model reads the chat message, so slang, typos and long
 * sentences ("chán quá có game nào chơi lúc nghỉ trưa ko") are understood in
 * any language. The model only *reads*: it returns the same values `ask.ts`
 * produces, plus one friendly line. Games are still picked by `finder.ts` from
 * the selection, so it cannot invent a game.
 *
 * Only a signed-in adult's question is sent here (ai-gate.ts, checked by
 * /api/finder): guests, accounts without a birth year and minors stay on the
 * word reader, so their text never leaves Game9K.
 *
 * Providers, chosen by which key is set (or forced with FINDER_AI=groq|claude):
 *  - Groq, free tier, no credit card (GROQ_API_KEY from console.groq.com):
 *    OpenAI-compatible endpoint, default model `openai/gpt-oss-120b`, the
 *    same free setup as the ai-doctor-admin project. Preferred when present.
 *  - Claude (ANTHROPIC_API_KEY), default `claude-opus-5-5` at low effort.
 * `FINDER_MODEL` overrides the model, FINDER_AI=off turns reading off.
 *
 * Every failure (timeout, rate limit, refusal, bad output) falls back to the
 * word reader: the chat never waits on it.
 */

const TIMEOUT_MS = Number(process.env.FINDER_TIMEOUT_MS) || 6000;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

function provider(): Provider | null {
    const mode = process.env.FINDER_AI;
    if (mode === 'off') return null;
    const groq = Boolean(process.env.GROQ_API_KEY);
    const claude = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
    if (mode === 'groq') return groq ? 'groq' : null;
    if (mode === 'claude') return claude ? 'claude' : null;
    return groq ? 'groq' : claude ? 'claude' : null;
}


export const aiEnabled = (): boolean => provider() !== null;

/** Which reader answered, for the chat's small label. */
export const aiProvider = (): Provider | null => provider();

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
- company.solo: says outright they play alone, by themselves, single player
- company.kid: for a child, or a parent choosing for a child
- skill.MEMORY, skill.LOGIC, skill.MATH, skill.LANGUAGE (words, English, spelling), skill.REFLEX, skill.CREATIVITY (dress-up, decorating, drawing, cooking)
- path.on: asks for a plan, a step-by-step session, a learning path, practice over time
- genre.racing (cars, motorbikes, driving), genre.shooter (shooting: "bắn nhau", "bắn súng", bubbles, tanks, targets), genre.action (fighting, ninja, battles), genre.sports (football, basketball...), genre.adventure (platform, running, exploring)
At most one value per facet (mood, time, company, skill), but several genre values when the message names several kinds ("thích đua xe với bắn nhau" is genre.racing and genre.shooter: "với" there joins two kinds, it does not mean playing with someone). An empty list is fine.

age: the child's or player's age when the message states one, else null.

topic: a theme or kind of game the message names that is not covered by the values, as 1 to 3 short English words that could appear in a game title (examples: "racing", "soccer", "cat", "cooking", "christmas", "chess"). Empty string when there is none. Never a game the message does not mention.

reply: one or two short, warm sentences in the language of the message, like a friendly gamer friend, saying what you understood. Do not name or promise specific games; the games are shown under your reply. No emoji. If the message is not about choosing a game, gently say you can only help pick games here. Game9K has no betting, casino or card gambling games: if asked for one, say so kindly and suggest a calm or a brain game instead. Never ask for personal details.`;

let client: Anthropic | null = null;

export interface AiReading {
    read: Ask;
    reply: string;
}

/** The model's JSON, turned into the word reader's shape. */
function toReading(out: z.infer<typeof Reading>): AiReading {
    const read: Ask = emptyAsk();
    for (const v of out.values) {
        const [facet, value] = v.split('.');
        if (facet === 'genre') { if (!read.genres.includes(value as Genre)) read.genres.push(value as Genre); }
        else if (facet === 'mood' && !read.mood) read.mood = value as Ask['mood'];
        else if (facet === 'time' && !read.time) read.time = value as Ask['time'];
        else if (facet === 'company' && !read.company) read.company = value as Ask['company'];
        else if (facet === 'skill' && !read.skill) read.skill = value as Skill;
        else if (facet === 'path') read.path = true;
    }
    if (out.age !== null && out.age >= 2 && out.age <= 17) read.age = out.age;
    read.rest = out.topic.replace(/[^\p{L}\p{N} ]+/gu, ' ').trim().slice(0, 40);
    return { read, reply: out.reply.trim().slice(0, 280) };
}

const JSON_SHAPE = `

Answer with one JSON object and nothing else, exactly these keys: {"values": [strings from the list], "age": integer or null, "topic": string, "reply": string}.`;

/** Groq's OpenAI-compatible chat endpoint in JSON mode; the output is checked against `Reading`. */
async function groqRead(message: string): Promise<AiReading | null> {
    const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model: modelFor('groq'),
            messages: [
                { role: 'system', content: SYSTEM + JSON_SHAPE },
                { role: 'user', content: message.slice(0, 200) },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.2,
            max_completion_tokens: 1024,
            // gpt-oss models think before answering; a little is enough to read one message.
            ...(modelFor('groq').startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
        console.warn(`[finder] groq error ${res.status}; word reader used`);
        return null;
    }
    const data = (await res.json()) as { choices?: { message?: { content?: string | null } }[] };
    const text = data.choices?.[0]?.message?.content;
    if (!text) return null;
    let json: unknown;
    try {
        json = JSON.parse(text);
    } catch {
        return null;
    }
    const parsed = Reading.safeParse(json);
    return parsed.success ? toReading(parsed.data) : null;
}

async function claudeRead(message: string): Promise<AiReading | null> {
    client ??= new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });
    try {
        const response = await client.messages.parse({
            model: modelFor('claude'),
            max_tokens: 1024,
            output_config: { effort: 'low', format: zodOutputFormat(Reading) },
            system: SYSTEM,
            messages: [{ role: 'user', content: message.slice(0, 200) }],
        });
        if (response.stop_reason === 'refusal' || !response.parsed_output) return null;
        return toReading(response.parsed_output);
    } catch (error) {
        if (error instanceof Anthropic.RateLimitError) console.warn('[finder] model rate limited; word reader used');
        else if (error instanceof Anthropic.APIError) console.warn(`[finder] model error ${error.status}; word reader used`);
        else console.warn('[finder] model unavailable; word reader used');
        return null;
    }
}

/** Reads `message` with the configured model; null when off, slow, or anything goes wrong. */
export async function aiRead(message: string): Promise<AiReading | null> {
    const p = provider();
    if (!p) return null;
    if (p === 'claude') return claudeRead(message);
    try {
        return await groqRead(message);
    } catch {
        console.warn('[finder] groq unavailable; word reader used');
        return null;
    }
}
