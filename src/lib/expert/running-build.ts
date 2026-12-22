/** Doc 76 §4 · Which build of a game is running now. Server only. */
import { prisma } from '@/src/lib/prisma';
import { ownGames } from '@/src/data/own-games';
import { isStudioSlug } from '@/src/lib/catalog/shared';
import type { RunningBuild } from './knowledge-rules';

/** Hash of each own game's files, baked in at build time by next.config.mjs (tools/catalog/own-game-builds.mjs). */
const ownBuilds: Record<string, string> = JSON.parse(process.env.OWN_GAME_BUILDS || '{}');

/** An own game's build, or null for a game that is not ours. No database. */
export function ownBuild(slug: string): RunningBuild | null {
    const game = ownGames.find((g) => g.id === slug);
    if (!game) return null;
    const hash = ownBuilds[game.url.split(/[?#]/)[0]];
    return hash ? { kind: 'known', version: hash.slice(0, 8), hash } : { kind: 'missing' };
}

/** The live build of each studio game: its label, and its row id as the hash. */
export async function studioBuilds(slugs: string[]): Promise<Map<string, RunningBuild>> {
    const mine = slugs.filter(isStudioSlug);
    if (!mine.length) return new Map();
    const rows = await prisma.gameBuild.findMany({ where: { status: 'LIVE', submission: { gameSlug: { in: mine } } }, select: { id: true, version: true, submission: { select: { gameSlug: true } } } });
    const out = new Map<string, RunningBuild>(mine.map((slug) => [slug, { kind: 'missing' }]));
    for (const r of rows) out.set(r.submission.gameSlug!, { kind: 'known', version: r.version, hash: r.id.replaceAll('-', '') });
    return out;
}

export async function runningBuild(slug: string): Promise<RunningBuild> {
    return ownBuild(slug) ?? (await studioBuilds([slug])).get(slug) ?? { kind: 'external' };
}
