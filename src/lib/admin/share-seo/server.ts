/**
 * The numbers of the "Chia sẻ & SEO" area (docs/nghiep-vu/96-chia-se-va-seo.md). Admin only: the routes ask
 * requireAdmin() first. A period is a cohort: the links made in it, and what became of them until now.
 */
import { prisma } from '@/src/lib/prisma';
import { isMissingSchema } from '@/src/lib/link-health/down';
import { NEWS } from '@/src/lib/news/articles';
import { NEWS_VIEW, SEARCH_ENGINES } from '@/src/lib/news/search-source';
import { vnDay } from '@/src/lib/player/ids';
import { sitemapEntries } from '@/src/lib/seo/sitemap-data';
import { addDays, anonTag, mondays, sumSearch } from './figures';
import { gscConfig } from './gsc';
import { openNickname } from './nickname';
import { checkArticle } from './seo-check';
import { CHART_WEEKS, type ChannelCount, type RangeDays, type SearchQuery, type ShareSeoReport } from './types';

/** The ready-made messages of an article, 1 to 7 (`share_template_copy`, props.template). */
export const TEMPLATES = [1, 2, 3, 4, 5, 6, 7] as const;
const TOP_SHARERS = 10;
const QUERIES_PER_ARTICLE = 5;
const QUERIES_ALL = 10;

/** An article's link is a GAME link whose score is the article's number (sharedNews). */
const NUMBERS = () => NEWS.map((n) => BigInt(n.no));

const channelRows = (since: string) => prisma.$queryRaw<Array<ChannelCount & { no: bigint }>>`
    SELECT l."score" AS no, l."channel", count(*)::int AS links,
           (count(*) FILTER (WHERE l."openCount" > 0))::int AS opened, sum(l."openCount")::int AS opens
      FROM "ShareLink" l
     WHERE l."kind" = 'GAME' AND l."score" = ANY(${NUMBERS()}::bigint[])
       AND l."createdAt" >= (${since}::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
     GROUP BY 1, 2`;

/** `share_open` names the code; days are Vietnam days. */
const openerRows = (since: string) => prisma.$queryRaw<Array<{ no: bigint; openers: number; played: number; returned: number }>>`
    WITH opened AS (
        SELECT l."score" AS no, l."gameSlug" AS game, e."playerId" AS player, min(e."occurredAt") AS at, min(e."day") AS day
          FROM "TrackEvent" e
          JOIN "ShareLink" l ON l."code" = e."props"->>'code'
         WHERE e."name" = 'share_open' AND e."day" >= ${since}::date
           AND l."kind" = 'GAME' AND l."score" = ANY(${NUMBERS()}::bigint[])
           AND l."createdAt" >= (${since}::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
           AND e."playerId" <> l."creatorPlayerId"
         GROUP BY 1, 2, 3
    ), seen AS (
        SELECT o.no,
               EXISTS (SELECT 1 FROM "PlayEvent" p WHERE p."playerId" = o.player AND p."gameSlug" = o.game
                          AND p."type" <> 'GAME_LOAD' AND p."occurredAt" >= o.at) AS played,
               EXISTS (SELECT 1 FROM "PlayEvent" p WHERE p."playerId" = o.player AND p."occurredAt" > o.at AND p."day" > o.day)
            OR EXISTS (SELECT 1 FROM "TrackEvent" t WHERE t."playerId" = o.player AND t."occurredAt" > o.at AND t."day" > o.day) AS returned
          FROM opened o
    )
    SELECT no, count(*)::int AS openers, (count(*) FILTER (WHERE played))::int AS played, (count(*) FILTER (WHERE returned))::int AS returned
      FROM seen GROUP BY no`;

const templateRows = (since: string) => prisma.$queryRaw<Array<{ no: string; copies: number; opens: number }>>`
    SELECT x.no, sum(x.copies)::int AS copies, coalesce(sum(l."openCount"), 0)::int AS opens
      FROM (SELECT e."props"->>'template' AS no, e."props"->>'code' AS code, count(*) AS copies
              FROM "TrackEvent" e
             WHERE e."name" = 'share_template_copy' AND e."day" >= ${since}::date AND e."props"->>'template' = ANY(${TEMPLATES.map(String)}::text[])
             GROUP BY 1, 2) x
      LEFT JOIN "ShareLink" l ON l."code" = x.code
     GROUP BY x.no`;

const sharerRows = (since: string) => prisma.$queryRaw<Array<{ id: string; links: number; opens: number }>>`
    SELECT l."creatorPlayerId"::text AS id, count(*)::int AS links, sum(l."openCount")::int AS opens
      FROM "ShareLink" l
     WHERE l."kind" = 'GAME' AND l."score" = ANY(${NUMBERS()}::bigint[])
       AND l."createdAt" >= (${since}::date::timestamp AT TIME ZONE 'Asia/Ho_Chi_Minh')
     GROUP BY 1 ORDER BY 3 DESC, 2 DESC, 1 LIMIT ${TOP_SHARERS}`;

const engineRows = (since: string) => prisma.$queryRaw<Array<{ slug: string; source: string; n: number }>>`
    SELECT e."props"->>'slug' AS slug, e."props"->>'source' AS source, count(*)::int AS n
      FROM "TrackEvent" e
     WHERE e."name" = ${NEWS_VIEW} AND e."day" >= ${since}::date
       AND e."props"->>'source' = ANY(${[...SEARCH_ENGINES]}::text[])
     GROUP BY 1, 2`;

const weeklyOpens = (from: string) => prisma.$queryRaw<Array<{ no: bigint; week: string; n: number }>>`
    SELECT l."score" AS no, to_char(date_trunc('week', e."day"), 'YYYY-MM-DD') AS week, count(*)::int AS n
      FROM "TrackEvent" e
      JOIN "ShareLink" l ON l."code" = e."props"->>'code'
     WHERE e."name" = 'share_open' AND e."day" >= ${from}::date
       AND l."kind" = 'GAME' AND l."score" = ANY(${NUMBERS()}::bigint[])
     GROUP BY 1, 2`;

interface GoogleData {
    lastDay: string | null;
    firstDay: string | null;
    fetchedAt: string | null;
    totals: Array<{ slug: string; clicks: number; impressions: number; position: number }>;
    weeks: Array<{ slug: string; week: string; clicks: number }>;
    bySlug: Array<SearchQuery & { slug: string }>;
    all: SearchQuery[];
}

/** null: the table is not there yet. */
async function googleData(since: string, chartFrom: string): Promise<GoogleData | null> {
    try {
        const [range] = await prisma.$queryRaw<Array<{ first: string | null; last: string | null; fetched: Date | null }>>`
            SELECT min("day")::text AS first, max("day")::text AS last, max("fetchedAt") AS fetched FROM "SearchConsoleDay"`;
        const [totals, weeks, bySlug, all] = await Promise.all([
            prisma.$queryRaw<GoogleData['totals']>`
                SELECT "slug", sum("clicks")::int AS clicks, sum("impressions")::int AS impressions,
                       coalesce(sum("position" * "impressions") / nullif(sum("impressions"), 0), 0)::float8 AS position
                  FROM "SearchConsoleDay" WHERE "query" = '' AND "day" >= ${since}::date GROUP BY 1`,
            prisma.$queryRaw<GoogleData['weeks']>`
                SELECT "slug", to_char(date_trunc('week', "day"), 'YYYY-MM-DD') AS week, sum("clicks")::int AS clicks
                  FROM "SearchConsoleDay" WHERE "query" = '' AND "day" >= ${chartFrom}::date GROUP BY 1, 2`,
            prisma.$queryRaw<GoogleData['bySlug']>`
                SELECT * FROM (
                    SELECT "slug", "query", sum("clicks")::int AS clicks, sum("impressions")::int AS impressions,
                           (sum("position" * "impressions") / nullif(sum("impressions"), 0))::float8 AS position,
                           row_number() OVER (PARTITION BY "slug" ORDER BY sum("clicks") DESC, sum("impressions") DESC, "query") AS rank
                      FROM "SearchConsoleDay" WHERE "query" <> '' AND "day" >= ${since}::date GROUP BY 1, 2) r
                 WHERE rank <= ${QUERIES_PER_ARTICLE} ORDER BY "slug", rank`,
            prisma.$queryRaw<SearchQuery[]>`
                SELECT "query", sum("clicks")::int AS clicks, sum("impressions")::int AS impressions,
                       (sum("position" * "impressions") / nullif(sum("impressions"), 0))::float8 AS position
                  FROM "SearchConsoleDay" WHERE "query" <> '' AND "day" >= ${since}::date
                 GROUP BY 1 ORDER BY 2 DESC, 3 DESC, 1 LIMIT ${QUERIES_ALL}`,
        ]);
        return { firstDay: range.first, lastDay: range.last, fetchedAt: range.fetched?.toISOString() ?? null, totals, weeks, bySlug, all };
    } catch (error) {
        if (isMissingSchema(error)) return null;
        throw error;
    }
}

export async function shareSeoReport(days: RangeDays, today: string = vnDay()): Promise<ShareSeoReport> {
    const since = addDays(today, 1 - days);
    const weeks = mondays(today, CHART_WEEKS);
    const [channels, openers, templates, sharers, engines, opens, google, sitemap] = await Promise.all([
        channelRows(since), openerRows(since), templateRows(since), sharerRows(since), engineRows(since), weeklyOpens(weeks[0]), googleData(since, weeks[0]), sitemapEntries('pages'),
    ]);
    const config = gscConfig();
    const words = ({ query, clicks, impressions, position }: SearchQuery): SearchQuery => ({ query, clicks, impressions, position });

    return {
        days,
        articles: NEWS.map((n) => {
            const mine = <T extends { no: bigint }>(rows: T[]) => rows.filter((r) => Number(r.no) === n.no);
            const who = mine(openers)[0];
            return {
                slug: n.slug,
                title: n.vi.title,
                hasGame: n.game !== null,
                channels: mine(channels).map((c) => ({ channel: c.channel, links: c.links, opened: c.opened, opens: c.opens })),
                openers: who?.openers ?? 0,
                played: who?.played ?? 0,
                returned: who?.returned ?? 0,
                engines: Object.fromEntries(engines.filter((e) => e.slug === n.slug).map((e) => [e.source, e.n])),
                google: google?.lastDay ? sumSearch(google.totals.filter((r) => r.slug === n.slug)) : null,
                queries: google?.bySlug.filter((q) => q.slug === n.slug).map(words) ?? [],
                weeks: weeks.map((week) => {
                    const known = google?.firstDay && google.lastDay && addDays(week, 6) >= google.firstDay && week <= google.lastDay;
                    return {
                        week,
                        share: mine(opens).find((o) => o.week === week)?.n ?? 0,
                        google: known ? (google.weeks.find((w) => w.slug === n.slug && w.week === week)?.clicks ?? 0) : null,
                    };
                }),
                seo: checkArticle(n, sitemap),
            };
        }),
        templates: TEMPLATES.map((no) => {
            const row = templates.find((r) => r.no === String(no));
            return { no, copies: row?.copies ?? 0, opens: row?.opens ?? 0 };
        }),
        sharers: sharers.map((s) => ({ id: s.id, tag: anonTag(s.id), links: s.links, opens: s.opens })),
        google: {
            // Numbers already stored stay on screen even if the key is taken away later.
            status: google === null && typeof config !== 'string' ? 'not_migrated' : google?.lastDay ? 'ready' : typeof config === 'string' ? config : 'waiting',
            lastDay: google?.lastDay ?? null,
            fetchedAt: google?.fetchedAt ?? null,
            queries: google?.all.map(words) ?? [],
        },
    };
}

/** The nickname behind "Người chơi #…", or null: only a sure adult's username (openNickname). */
export async function sharerNickname(playerId: string): Promise<string | null> {
    const player = await prisma.player.findUnique({ where: { id: playerId }, select: { user: { select: { username: true, birthYear: true, name: true, email: true } } } });
    return openNickname(player?.user);
}
