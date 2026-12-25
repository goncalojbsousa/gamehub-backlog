/**
 * P0 · Launch numbers of games, from what the play page already records:
 * play time per player and the share of plays over 3 minutes (Poki Player
 * Fit), the median round, and the SDK's ready / error reports (game_ready,
 * game_error) for load time and crash-free plays. Server only.
 * SQL: app_private.game_launch_stats (migration 20270105090000_p0_launchpad_gates).
 */
import { prisma } from '@/src/lib/prisma';
import { toLaunchStats, type LaunchRow, type LaunchStats } from './launch-math';

export type { LaunchStats };

export async function launchStats(slugs: string[], from: string, to: string): Promise<Map<string, LaunchStats>> {
    if (!slugs.length) return new Map();
    const rows = await prisma.$queryRaw<LaunchRow[]>`SELECT * FROM app_private.game_launch_stats(${slugs}::text[], ${from}::date, ${to}::date)`;
    return new Map(rows.map((r) => [r.slug, toLaunchStats(r)]));
}
