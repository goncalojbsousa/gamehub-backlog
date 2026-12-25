/** The nightly Google Search Console job and its table "SearchConsoleDay" (docs/nghiep-vu/96-chia-se-va-seo.md §5). */
import { prisma } from '@/src/lib/prisma';
import { isMissingSchema } from '@/src/lib/link-health/down';
import { vnDay } from '@/src/lib/player/ids';
import { addDays } from './figures';
import { fetchSearchDays, gscConfig, type GscRow } from './gsc';

/** The first run reads this far back; later runs only the days since the last one stored. */
export const BACKFILL_DAYS = 90;
/** Days read again each night, in case Google corrected them. */
export const OVERLAP_DAYS = 3;
/** The job may take this long; the link check that follows needs the rest of the minute. */
const TIME_LIMIT_MS = 15_000;
const CHUNK = 2_000;

export function syncStart(lastDay: string | null, today: string): string {
    const oldest = addDays(today, -BACKFILL_DAYS);
    const start = lastDay ? addDays(lastDay, -OVERLAP_DAYS) : oldest;
    return start < oldest ? oldest : start;
}

/** Overwrites the same day, address and words, so a second run never doubles anything. */
export async function storeRows(rows: GscRow[]): Promise<void> {
    for (let i = 0; i < rows.length; i += CHUNK) {
        await prisma.$executeRaw`
            INSERT INTO "SearchConsoleDay" ("day", "url", "query", "slug", "lang", "impressions", "clicks", "ctr", "position", "fetchedAt")
            SELECT r."day", r."url", r."query", r."slug", r."lang", r."impressions", r."clicks", r."ctr", r."position", now()
              FROM jsonb_to_recordset(${JSON.stringify(rows.slice(i, i + CHUNK))}::jsonb)
                AS r("day" date, "url" text, "query" text, "slug" text, "lang" text, "impressions" int, "clicks" int, "ctr" float8, "position" float8)
            ON CONFLICT ("day", "url", "query") DO UPDATE
               SET "impressions" = excluded."impressions", "clicks" = excluded."clicks", "ctr" = excluded."ctr",
                   "position" = excluded."position", "fetchedAt" = excluded."fetchedAt"`;
    }
}

export type GscSync = { skipped: 'missing' | 'invalid' | 'not_migrated' } | { from: string; to: string; rows: number };

/** Throws GscError (a safe word) when Google refuses; the caller logs it and goes on. */
export async function syncSearchConsole(fetchImpl: typeof fetch = fetch, today: string = vnDay()): Promise<GscSync> {
    const config = gscConfig();
    if (typeof config === 'string') return { skipped: config };
    let last: Date | null;
    try {
        last = (await prisma.searchConsoleDay.aggregate({ _max: { day: true } }))._max.day;
    } catch (error) {
        if (isMissingSchema(error)) return { skipped: 'not_migrated' };
        throw error;
    }
    const from = syncStart(last?.toISOString().slice(0, 10) ?? null, today);
    const rows = await fetchSearchDays(config, from, today, AbortSignal.timeout(TIME_LIMIT_MS), fetchImpl);
    await storeRows(rows);
    return { from, to: today, rows: rows.length };
}
