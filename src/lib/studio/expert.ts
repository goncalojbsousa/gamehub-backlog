/**
 * S7 · What a studio reads from the expert track (docs/nghiep-vu/20-noi-con-lai-v5.md §1):
 * locked briefs it is invited to quote on, the last soft-launch decision on each
 * of its games, and the "changes needed" note of a game's latest verification form.
 *
 * Read only. Never an expert's or admin's name, email, field or id: the studio
 * sees what was decided and why, not who. Server only (the shapers are pure).
 */
import { prisma } from '@/src/lib/prisma';
import { latestSoftLaunchDecision } from '@/src/lib/expert/soft-launch';
import { DEFAULT_KILLS, METRIC_KEYS, PLAY_TIME_KEYS, failingMetrics, metricPasses, versionLabel, type Decision, type MetricKey, type Metrics } from '@/src/lib/expert/rules';

export const MAX_STUDIO_BRIEFS = 20;

export interface StudioBriefView {
    id: string;
    code: string;
    title: string;
    version: string;
    audience: string;
    minDevice: string;
    verbs: string[];
    loopSeconds: number;
    loopText: string;
    /** Default knock-outs as `xp.kill.<key>` keys, then the brief's own as text. */
    kills: { key: string | null; text: string | null }[];
    d1Pct: number;
    d7Pct: number;
    lockedAt: string | null;
    requirements: { code: string; text: string }[];
}

export interface StudioDecisionView {
    gameSlug: string;
    gameTitle: string;
    decision: Decision;
    reason: string;
    decidedAt: string;
    /** Only the metrics that have a number. */
    rows: { key: MetricKey; value: number; threshold: number | null; pass: boolean }[];
}

export interface StudioChangesView {
    gameSlug: string;
    gameTitle: string;
    buildVersion: string;
    note: string;
    updatedAt: string;
}

export interface StudioExpertView {
    briefs: StudioBriefView[];
    decisions: StudioDecisionView[];
    changes: StudioChangesView[];
}

export const EMPTY_STUDIO_EXPERT: StudioExpertView = { briefs: [], decisions: [], changes: [] };

interface BriefRow {
    id: string;
    code: string;
    title: string;
    major: number;
    minor: number;
    status: string;
    audience: string;
    minDevice: string;
    verbs: string[];
    loopSeconds: number;
    loopText: string;
    extraKills: string[];
    d1Pct: number;
    d7Pct: number;
    lockedAt: Date | null;
    requirements: { code: string; text: string; retiredAt: Date | null }[];
}

/** A locked brief as the studio reads it; anything else (draft, cancelled) is not shown. */
export function briefForStudio(b: BriefRow): StudioBriefView | null {
    if (b.status !== 'LOCKED') return null;
    return {
        id: b.id,
        code: b.code,
        title: b.title,
        version: versionLabel(b.major, b.minor),
        audience: b.audience,
        minDevice: b.minDevice,
        verbs: b.verbs,
        loopSeconds: b.loopSeconds,
        loopText: b.loopText,
        kills: [...DEFAULT_KILLS.map((k) => ({ key: k, text: null })), ...b.extraKills.map((x) => ({ key: null, text: x }))],
        d1Pct: b.d1Pct,
        d7Pct: b.d7Pct,
        lockedAt: b.lockedAt?.toISOString() ?? null,
        requirements: b.requirements
            .filter((r) => !r.retiredAt)
            .map((r) => ({ code: r.code, text: r.text }))
            .sort((a, z) => a.code.localeCompare(z.code)),
    };
}

export function decisionRows(metrics: Metrics, thresholds: Metrics): StudioDecisionView['rows'] {
    // The play-time pair passes together when either one does.
    const failing = failingMetrics(metrics, thresholds);
    return METRIC_KEYS.flatMap((key) => {
        const value = metrics[key];
        if (value == null) return [];
        const threshold = thresholds[key] ?? null;
        const pass = (PLAY_TIME_KEYS as readonly string[]).includes(key) ? !failing.includes(key) : metricPasses(key, value, threshold);
        return [{ key, value, threshold, pass }];
    });
}

/** The note of the newest form only, and only while that form asks for changes. */
export function changesNote(latest: { status: string; note: string | null; buildVersion: string; updatedAt: Date } | null | undefined) {
    if (!latest || latest.status !== 'CHANGES') return null;
    const note = latest.note?.trim();
    if (!note) return null;
    return { buildVersion: latest.buildVersion, note, updatedAt: latest.updatedAt.toISOString() };
}

/**
 * The expert part of one studio. `games` are the studio's own catalog games
 * (the caller has already checked membership). A missing table (expert
 * migration not applied yet) or any read error gives the empty view.
 */
export async function studioExpert(studioId: string, active: boolean, games: { slug: string; title: string }[]): Promise<StudioExpertView> {
    try {
        const slugs = games.map((g) => g.slug);
        const title = new Map(games.map((g) => [g.slug, g.title]));
        const [briefRows, forms, decisions] = await Promise.all([
            active
                ? prisma.expertBrief.findMany({
                      where: { studioId, status: 'LOCKED' },
                      orderBy: { lockedAt: 'desc' },
                      take: MAX_STUDIO_BRIEFS,
                      select: {
                          id: true,
                          code: true,
                          title: true,
                          major: true,
                          minor: true,
                          status: true,
                          audience: true,
                          minDevice: true,
                          verbs: true,
                          loopSeconds: true,
                          loopText: true,
                          extraKills: true,
                          d1Pct: true,
                          d7Pct: true,
                          lockedAt: true,
                          requirements: { select: { code: true, text: true, retiredAt: true } },
                      },
                  })
                : Promise.resolve([] as BriefRow[]),
            slugs.length
                ? prisma.expertVerification.findMany({
                      where: { gameSlug: { in: slugs } },
                      orderBy: { createdAt: 'desc' },
                      distinct: ['gameSlug'],
                      select: { gameSlug: true, status: true, note: true, buildVersion: true, updatedAt: true },
                  })
                : Promise.resolve([]),
            Promise.all(slugs.map(async (slug) => ({ slug, d: await latestSoftLaunchDecision(slug) }))),
        ]);
        return {
            briefs: briefRows.map(briefForStudio).filter((b): b is StudioBriefView => b !== null),
            decisions: decisions.flatMap(({ slug, d }) =>
                d ? [{ gameSlug: slug, gameTitle: title.get(slug) ?? slug, decision: d.decision, reason: d.reason, decidedAt: d.decidedAt, rows: decisionRows(d.metrics, d.thresholds) }] : [],
            ),
            changes: forms.flatMap((f) => {
                const c = changesNote(f);
                return c ? [{ gameSlug: f.gameSlug, gameTitle: title.get(f.gameSlug) ?? f.gameSlug, ...c }] : [];
            }),
        };
    } catch (error) {
        console.error('studio expert view failed:', error);
        return EMPTY_STUDIO_EXPERT;
    }
}
