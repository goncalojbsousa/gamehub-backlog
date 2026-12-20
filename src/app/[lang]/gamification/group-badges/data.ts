/**
 * S7 · Group badges on /gamification and the public profile
 * (docs/nghiep-vu/20-noi-con-lai-v5.md §3): planets of friend groups at
 * level 2+ (S1 `groupBadges`) and storyline badges (S3 `storyBadges`).
 *
 * `own` (the player's own page) names the group; `public` (a public profile)
 * shows the level only: a group's name is chosen by its members and may hold
 * a school or a real name. Family groups never come back from `groupBadges`.
 */
import { groupBadges } from '@/src/lib/friends/planet';
import { storyBadges } from '@/src/lib/story/server';
import { primaryPlayerOf } from '@/src/lib/player/store';

/** Story badges that have a name to show; any other id is left out. */
export const STORY_BADGE_KEYS = { tet2027_group: 'story.tet.badge' } as const;
export type StoryBadgeKey = (typeof STORY_BADGE_KEYS)[keyof typeof STORY_BADGE_KEYS];

export type GroupBadgeItem =
    | { kind: 'planet'; level: number; name: string | null }
    | { kind: 'story'; badge: string; key: StoryBadgeKey; earnedAt: string };

export const MAX_PLANET_BADGES = 5;

export function badgeItems(
    planets: { groupName: string; level: number }[],
    story: { badge: string; earnedAt: string }[],
    mode: 'own' | 'public',
): GroupBadgeItem[] {
    const out: GroupBadgeItem[] = [];
    for (const s of story) {
        const key = (STORY_BADGE_KEYS as Record<string, StoryBadgeKey>)[s.badge];
        if (key && !out.some((x) => x.kind === 'story' && x.badge === s.badge)) out.push({ kind: 'story', badge: s.badge, key, earnedAt: s.earnedAt });
    }
    const sorted = [...planets].filter((p) => p.level >= 2).sort((a, b) => b.level - a.level).slice(0, MAX_PLANET_BADGES);
    for (const p of sorted) out.push({ kind: 'planet', level: p.level, name: mode === 'own' ? p.groupName : null });
    return out;
}

/** The account's badges, or [] (no player yet, tables missing, any error). */
export async function loadGroupBadges(userId: string, mode: 'own' | 'public'): Promise<GroupBadgeItem[]> {
    try {
        const playerId = await primaryPlayerOf(userId);
        if (!playerId) return [];
        const [planets, story] = await Promise.all([groupBadges(playerId).catch(() => []), storyBadges(playerId).catch(() => [])]);
        return badgeItems(planets, story, mode);
    } catch (error) {
        console.error('group badges failed:', error);
        return [];
    }
}
