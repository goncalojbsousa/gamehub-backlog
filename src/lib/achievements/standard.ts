/**
 * Achievements of one game (docs/nghiep-vu/154-thanh-tuu-tung-game.md): six per game, in src/data/achievements/<game id>.json.
 *
 *   { "version": 1, "achievements": [
 *     { "id": "tile-512", "tier": "start" | "skilled" | "master", "title": { 12 languages }, "text": { 12 languages } } ] }
 *
 * The game says G9K.achieve('tile-512') when it happens. The words are Game9K's own, never text from a frame.
 * They give no XP and no gift, and are never compared with another player's: the browser alone reports them.
 */
import { localeCodes, type LocaleCode } from '@/src/constants/locales';
import { NOTE_ID_RE } from '@/src/lib/learn/standard';

/** An achievement's id: the same pattern as a study note's, as public/g/g9k.js lets it through. */
export const ACHIEVEMENT_ID_RE = NOTE_ID_RE;
export const TIERS = ['start', 'skilled', 'master'] as const;
export type Tier = (typeof TIERS)[number];
/** How many of each tier a game has, in this order in the file. */
export const PER_TIER: Record<Tier, number> = { start: 2, skilled: 3, master: 1 };
export const TITLE_MAX = 24;
export const TEXT_MAX = 100;

export interface AchievementText {
    id: string;
    tier: Tier;
    title: Record<LocaleCode, string>;
    text: Record<LocaleCode, string>;
}
/** One achievement in the language of the page: what the server hands to the browser. */
export interface Achievement {
    id: string;
    tier: Tier;
    title: string;
    text: string;
}

/** Everything wrong with a game's file, in words; empty when it is right. */
export function checkAchievements(data: unknown): string[] {
    const file = data as { version?: unknown; achievements?: AchievementText[] } | null;
    if (file?.version !== 1 || !Array.isArray(file.achievements)) return ['needs { "version": 1, "achievements": [...] }'];
    const out: string[] = [];
    const tiers = file.achievements.map((a) => a.tier).join();
    if (tiers !== TIERS.flatMap((t) => Array<Tier>(PER_TIER[t]).fill(t)).join()) out.push(`tiers must be 2 start, 3 skilled, 1 master, in that order: ${tiers}`);
    const seen = new Set<string>();
    for (const a of file.achievements) {
        if (!ACHIEVEMENT_ID_RE.test(a.id) || seen.has(a.id)) out.push(`${a.id}: bad or repeated id`);
        seen.add(a.id);
        for (const [field, max] of [['title', TITLE_MAX], ['text', TEXT_MAX]] as const)
            for (const lang of localeCodes) {
                const words = a[field]?.[lang];
                if (typeof words !== 'string' || !words.trim()) out.push(`${a.id}: no ${field} in ${lang}`);
                else if ([...words].length > max) out.push(`${a.id}: ${field} in ${lang} is over ${max} characters`);
            }
    }
    return out;
}
