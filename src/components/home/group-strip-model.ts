/**
 * S5 · N1 group strip: picks the one group to show and shapes it, from the
 * answers of GET /api/friends and GET /api/friends/streaks (S1). Pure and
 * framework-free (tests/player/s5-home.test.ts); no member names are kept.
 */

export interface ApiPlanet {
    level: number;
    /** @deprecated old random coordinates, always null (A1). */
    pos: { x: number; y: number; z: number } | null;
    theme: string;
    week: { xp: number; goal: number; reached: boolean; daysLeft: number };
    /** A1: the real place of the body of the group's current stage, AU. */
    place?: ApiPlace | null;
}

export interface ApiPlace {
    stage: number | null;
    body: string;
    au: { x: number; y: number; z: number };
    at: string;
}

export interface ApiGroup {
    id: string;
    name: string;
    kind: string;
    members: number;
    planet: ApiPlanet | null;
}

export interface ApiStreak {
    groupId: string;
    streak: { days: number };
}

export interface StripGroup {
    id: string;
    name: string;
    family: boolean;
    members: number;
    level: number;
    /** @deprecated always null since A1: see `place`. */
    pos: { x: number; y: number; z: number } | null;
    place: ApiPlace | null;
    theme: string;
    xp: number;
    goal: number;
    reached: boolean;
    daysLeft: number;
    /** Days kept in a row; 0 when unknown or broken. */
    streak: number;
}

/**
 * First group (in the API's order: joined earliest) that has not reached its
 * weekly goal, else the first group; groups without a planet are skipped.
 */
export function pickStripGroup(groups: readonly ApiGroup[] | undefined, streaks: readonly ApiStreak[] | undefined): StripGroup | null {
    const withPlanet = (groups ?? []).filter((g): g is ApiGroup & { planet: ApiPlanet } => Boolean(g?.id && g.planet?.week));
    const g = withPlanet.find((x) => !x.planet.week.reached) ?? withPlanet[0];
    if (!g) return null;
    const streak = (streaks ?? []).find((s) => s.groupId === g.id)?.streak.days ?? 0;
    const { week } = g.planet;
    return {
        id: g.id,
        name: g.name,
        family: g.kind === 'FAMILY',
        members: g.members,
        level: g.planet.level,
        pos: null,
        place: g.planet.place ?? null,
        theme: g.planet.theme,
        xp: Math.max(0, week.xp),
        goal: Math.max(0, week.goal),
        reached: week.reached,
        daysLeft: Math.max(0, week.daysLeft),
        streak: Math.max(0, streak),
    };
}

/** Family groups live under /family, friend groups under /friends. */
export function stripHref(g: Pick<StripGroup, 'id' | 'family'>): string {
    return `${g.family ? '/family' : '/friends'}/${encodeURIComponent(g.id)}`;
}

/** Bar width, 0-100; a reached goal is always a full bar. */
export function weekPercent(g: Pick<StripGroup, 'xp' | 'goal' | 'reached'>): number {
    if (g.reached) return 100;
    if (g.goal <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((g.xp / g.goal) * 100)));
}
