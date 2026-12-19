/**
 * The typed side of "Hỏi Chíp", without the server around it, so tests can
 * check the order of the gates with fakes: mode and key, then the age check on
 * the server, then the input filter, then the rate limit, and only then the
 * model; its reply goes through the output filter. Any "no" is a fallback
 * reason and the panel shows a ready-made answer instead.
 */
import { MOODS, TALK_MAX_CHARS, TALK_MAX_REPLY, canTypeFor, type Mood, type TalkGame, type TalkMode } from './talk';
import { replyIsSafe, screenInput, type InputBlock } from './talk-filter';

export interface ModelTalk {
    reply: string;
    mood: string;
    gameIds: string[];
}

export interface TypedDeps {
    mode: TalkMode;
    /** A model key is set and FINDER_AI is not off. */
    aiOn: boolean;
    /** Reads the session and the birth year on the server (ai-gate.ts). */
    isAdult: () => Promise<boolean>;
    /** The shared per-address budget (ai/limit.ts). */
    allow: () => boolean;
    /** Calls the model; gets only the question and the game's title, never who asks. */
    ask: (question: string) => Promise<ModelTalk | null>;
    /** The games the model may point to (the game's similar games), read after `ask`. */
    games: () => readonly TalkGame[];
}

export type TypedResult =
    | { kind: 'ai'; reply: string; mood: Mood; games: TalkGame[] }
    | { kind: 'fallback'; reason: 'not-allowed' | 'busy' | 'error' | 'unsafe' | InputBlock };

export async function answerTyped(text: string, deps: TypedDeps): Promise<TypedResult> {
    if (!canTypeFor(deps.mode, true, deps.aiOn)) return { kind: 'fallback', reason: 'not-allowed' };
    if (!(await deps.isAdult().catch(() => false))) return { kind: 'fallback', reason: 'not-allowed' };
    const block = screenInput(text, TALK_MAX_CHARS);
    if (block) return { kind: 'fallback', reason: block };
    if (!deps.allow()) return { kind: 'fallback', reason: 'busy' };
    const out = await deps.ask(text.trim()).catch(() => null);
    if (!out) return { kind: 'fallback', reason: 'error' };
    const reply = out.reply.trim();
    if (!replyIsSafe(reply, TALK_MAX_REPLY)) return { kind: 'fallback', reason: 'unsafe' };
    const mood: Mood = (MOODS as readonly string[]).includes(out.mood) ? (out.mood as Mood) : 'vui';
    // Only games we handed over: the model cannot invent one.
    const games = deps.games().filter((g) => out.gameIds.includes(g.id));
    return { kind: 'ai', reply, mood, games };
}
