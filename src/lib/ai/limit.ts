/**
 * The model costs money per message: each address gets a few model readings
 * per ten minutes, then the rule answers reply alone. Shared by the game
 * finder and "Hỏi Chip", so one budget covers both. Per server instance, which
 * is enough to stop one tab from looping.
 */
const AI_PER_WINDOW = 20;
const WINDOW_MS = 10 * 60 * 1000;
const seen = new Map<string, { n: number; since: number }>();

export function allowAi(request: Request, now: number = Date.now()): boolean {
    const ip = (request.headers.get('x-forwarded-for') ?? '').split(',')[0].trim() || 'local';
    const entry = seen.get(ip);
    if (!entry || now - entry.since > WINDOW_MS) {
        if (seen.size > 5000) seen.clear();
        seen.set(ip, { n: 1, since: now });
        return true;
    }
    entry.n += 1;
    return entry.n <= AI_PER_WINDOW;
}
