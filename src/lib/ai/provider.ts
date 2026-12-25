import 'server-only';
import Anthropic from '@anthropic-ai/sdk';
import { zodOutputFormat } from '@anthropic-ai/sdk/helpers/zod';
import type { z } from 'zod/v4';
import { modelFor, type Provider } from '@/src/lib/search/finder-model';

/**
 * The one way Game9K calls a language model, shared by the game finder
 * (search/ai-reader.ts) and "Hỏi Chip" (chip/talk-ai.ts). No new key: the
 * provider is chosen by which key is already set, or forced with
 * FINDER_AI=groq|claude; FINDER_AI=off turns every model call off.
 *
 *  - Groq (GROQ_API_KEY): OpenAI-compatible endpoint in JSON mode. Preferred.
 *  - Claude (ANTHROPIC_API_KEY): structured output checked against the schema.
 *
 * Every failure (timeout, rate limit, refusal, output that does not match the
 * schema) is `null`: callers always have an answer of their own to fall back on.
 */

const TIMEOUT_MS = Number(process.env.FINDER_TIMEOUT_MS) || 6000;
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

export function provider(): Provider | null {
    const mode = process.env.FINDER_AI;
    if (mode === 'off') return null;
    const groq = Boolean(process.env.GROQ_API_KEY);
    const claude = Boolean(process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN);
    if (mode === 'groq') return groq ? 'groq' : null;
    if (mode === 'claude') return claude ? 'claude' : null;
    return groq ? 'groq' : claude ? 'claude' : null;
}

let client: Anthropic | null = null;

export interface ModelAsk<T> {
    /** Log tag, e.g. "finder" or "chip". */
    tag: string;
    system: string;
    /** For Groq's JSON mode: one line saying the exact keys to answer with. */
    jsonShape: string;
    user: string;
    schema: z.ZodType<T>;
}

async function groqAsk<T>({ tag, system, jsonShape, user, schema }: ModelAsk<T>): Promise<T | null> {
    const model = modelFor('groq');
    const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({
            model,
            messages: [
                { role: 'system', content: system + jsonShape },
                { role: 'user', content: user },
            ],
            response_format: { type: 'json_object' },
            temperature: 0.2,
            max_completion_tokens: 1024,
            // gpt-oss models think before answering; a little is enough here.
            ...(model.startsWith('openai/gpt-oss') ? { reasoning_effort: 'low' } : {}),
        }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
        console.warn(`[${tag}] groq error ${res.status}; fallback used`);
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
    const parsed = schema.safeParse(json);
    return parsed.success ? parsed.data : null;
}

async function claudeAsk<T>({ tag, system, user, schema }: ModelAsk<T>): Promise<T | null> {
    client ??= new Anthropic({ timeout: TIMEOUT_MS, maxRetries: 0 });
    try {
        const response = await client.messages.parse({
            model: modelFor('claude'),
            max_tokens: 1024,
            output_config: { effort: 'low', format: zodOutputFormat(schema) },
            system,
            messages: [{ role: 'user', content: user }],
        });
        if (response.stop_reason === 'refusal' || !response.parsed_output) return null;
        return response.parsed_output as T;
    } catch (error) {
        if (error instanceof Anthropic.RateLimitError) console.warn(`[${tag}] model rate limited; fallback used`);
        else if (error instanceof Anthropic.APIError) console.warn(`[${tag}] model error ${error.status}; fallback used`);
        else console.warn(`[${tag}] model unavailable; fallback used`);
        return null;
    }
}

/** Asks the configured model for JSON matching `schema`; null when off, slow, or anything goes wrong. */
export async function askModel<T>(ask: ModelAsk<T>): Promise<T | null> {
    const p = provider();
    if (!p) return null;
    if (p === 'claude') return claudeAsk(ask);
    try {
        return await groqAsk(ask);
    } catch {
        console.warn(`[${ask.tag}] groq unavailable; fallback used`);
        return null;
    }
}
