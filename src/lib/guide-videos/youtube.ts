import 'server-only';
import { judge, type VideoVerdict } from './rules';

/**
 * Asks the YouTube Data API about videos before they may be embedded (its terms require checking "made for kids"
 * first). 1 unit of the free 10,000 a day per call of up to 50 videos. Without YOUTUBE_API_KEY the whole
 * player-sent part is off: nothing is shown, nothing is accepted.
 */
const API = 'https://www.googleapis.com/youtube/v3/videos';
const BATCH = 50;

const key = () => process.env.YOUTUBE_API_KEY?.trim() || null;
export const youTubeReady = (): boolean => key() !== null;

/** The reason Google gave, when it gave one (never the key): quotaExceeded, apiKeyInvalid and friends. */
function reasonOf(body: string): string | null {
    try {
        const reason = (JSON.parse(body.slice(0, 4000)) as { error?: { errors?: { reason?: unknown }[] } }).error?.errors?.[0]?.reason;
        return typeof reason === 'string' && /^[A-Za-z0-9_.-]+$/.test(reason) ? reason.slice(0, 40) : null;
    } catch {
        return null;
    }
}

/**
 * One verdict per id. Throws `youtube_…` when YouTube cannot be asked: not knowing is never a yes. The suffix
 * says which failure it was (http status and Google's reason, or network) so the server log shows whether the
 * key, its quota or the network is at fault — the sender only ever sees "the check itself failed".
 */
export async function askYouTube(ids: readonly string[]): Promise<Map<string, VideoVerdict>> {
    const secret = key();
    if (!secret) throw new Error('youtube_off');
    const verdicts = new Map<string, VideoVerdict>();
    for (let at = 0; at < ids.length; at += BATCH) {
        const some = ids.slice(at, at + BATCH);
        // The key goes in a header, so it is in no address and no log.
        // No result-count parameter beside id: YouTube refuses that pairing as an invalid filter.
        let res: Response;
        try {
            res = await fetch(`${API}?part=status,contentDetails&id=${some.join(',')}`, {
                headers: { 'X-Goog-Api-Key': secret },
                cache: 'no-store',
                signal: AbortSignal.timeout(6_000),
            });
        } catch {
            throw new Error('youtube_network');
        }
        if (!res.ok) {
            const reason = reasonOf(await res.text().catch(() => ''));
            throw new Error(`youtube_http_${res.status}${reason ? `_${reason}` : ''}`);
        }
        const { items } = (await res.json()) as { items?: { id: string }[] };
        if (!Array.isArray(items)) throw new Error('youtube_answer');
        for (const id of some) verdicts.set(id, judge(items.find((x) => x.id === id)));
    }
    return verdicts;
}
