/**
 * B2 · Server view of the skill profile. Scores come from the nightly job
 * (app_private.compute_skill_snapshots); this only reads them back.
 */

import { prisma } from '@/src/lib/prisma';
import { playComboGames } from '@/src/data/playcombo-games';
import { gameLookup } from '@/src/lib/catalog/studio';
import { playerIds } from '@/src/lib/player/time';
import type { Writer } from '@/src/lib/player/server';
import { SKILLS, recentWeeks, weakestSkill, type Skill, type SkillReport, type SkillSeries } from '@/src/lib/player/skillMeta';

const asDate = (day: string) => new Date(`${day}T00:00:00.000Z`);
const FRESH_WEEKS = 4;

export async function skillReport(writer: Writer, now: Date = new Date()): Promise<SkillReport> {
    const weeks = recentWeeks(undefined, now);
    const ids = await playerIds(writer);
    const rows = await prisma.playerSkillSnapshot.findMany({
        where: { playerId: { in: ids }, weekStart: { gte: asDate(weeks[0]) } },
        select: { skill: true, weekStart: true, score: true, samples: true },
    });

    // An account can hold rows under an older player too: per skill and week,
    // the row with the most rounds wins.
    const best = new Map<string, { score: number; samples: number }>();
    for (const r of rows) {
        const key = `${r.skill}|${r.weekStart.toISOString().slice(0, 10)}`;
        const prev = best.get(key);
        if (!prev || r.samples > prev.samples) best.set(key, { score: r.score, samples: r.samples });
    }

    const skills: SkillSeries[] = SKILLS.map((skill) => {
        const points = weeks.map((w) => best.get(`${skill}|${w}`)?.score ?? null);
        // A score older than the last 4 weeks is history, not "now".
        const latest = points.slice(-FRESH_WEEKS).reverse().find((p) => p != null) ?? null;
        return { skill, points, latest };
    });
    const weakest = weakestSkill(skills);
    const suggestions = weakest ? await suggestFor(weakest, ids, weeks[weeks.length - 1]) : [];
    return { weeks, skills, weakest, suggestions };
}

async function suggestFor(skill: Skill, ids: string[], week: string): Promise<SkillReport['suggestions']> {
    const rows = await prisma.$queryRaw<{ slug: string }[]>`
        SELECT c."gameSlug" AS slug
          FROM "GameCuration" c
          LEFT JOIN LATERAL (
              SELECT s."q" FROM "GameQualitySnapshot" s
               WHERE s."gameSlug" = c."gameSlug" AND s."sampleSessions" >= 200
               ORDER BY s."computedOn" DESC LIMIT 1
          ) q ON true
         WHERE (c."primarySkill" = ${skill} OR c."secondarySkill" = ${skill})
           AND c."shelf" IN ('FEATURED', 'SHELF')
           AND (c."shelf" = 'FEATURED' OR c."gameSlug" LIKE 'st-%' OR c."gameSlug" = ANY(${playComboGames.map((g) => g.id)}))
           AND NOT EXISTS (
               SELECT 1 FROM "PlayerGameStat" g
                WHERE g."gameSlug" = c."gameSlug" AND g."playerId" = ANY(${ids}::uuid[])
           )
         ORDER BY (c."primarySkill" = ${skill}) DESC, q."q" DESC NULLS LAST, md5(c."gameSlug" || ${week})
         LIMIT 12`;
    const games = await gameLookup();
    const out: SkillReport['suggestions'] = [];
    for (const r of rows) {
        const game = games.get(r.slug);
        if (game) out.push({ slug: game.id, title: game.title, image: game.image });
        if (out.length === 3) break;
    }
    return out;
}
