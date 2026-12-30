import { NextResponse } from 'next/server';
import { timingSafeEqual } from 'node:crypto';
import { revalidateTag } from 'next/cache';
import { prisma } from '@/src/lib/prisma';
import { runNightlyLinkCheck, type LinkRunSummary } from '@/src/lib/link-health/server';
import { syncSearchConsole, type GscSync } from '@/src/lib/admin/share-seo/gsc-store';
import { GscError } from '@/src/lib/admin/share-seo/gsc';
import { purgeOldNotes } from '@/src/lib/game-voice/notes';
import { purgeDroppedComments } from '@/src/lib/news-comments/db';
import { purgeDroppedGuides, recheckGuides } from '@/src/lib/guide-videos/db';
import { guidesChanged } from '@/src/lib/guide-videos/server';
import { askYouTube, youTubeReady } from '@/src/lib/guide-videos/youtube';
import { purgeConnectors } from '@/src/lib/connector/store';
import { CURATION_TAG } from '@/src/lib/shelves/tags';

export const dynamic = 'force-dynamic';
export const maxDuration = 60;

/**
 * GET /api/cron/nightly — Vercel Cron, 19:00 UTC = 02:00 Vietnam time.
 *
 * Vercel sends `Authorization: Bearer $CRON_SECRET`. Without CRON_SECRET set
 * the route refuses every call, so it is never open by accident. The work runs
 * in app_private.nightly: skill scores (B2), quality Q (A2/E3) and, on
 * Mondays, cleanup of idle guests. Then Google Search Console (doc 96) and the game link check (doc 33) uses
 * the time left: a few hundred embeds a night, the whole catalogue in a week.
 */
export async function GET(request: Request) {
    const secret = process.env.CRON_SECRET;
    if (!secret || !authorized(request.headers.get('authorization'), `Bearer ${secret}`)) {
        return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
    }

    const started = Date.now();
    let result: Record<string, unknown> | null = null;
    try {
        const rows = await prisma.$queryRaw<{ result: string }[]>`
            SELECT app_private.nightly(now())::text AS result`;
        result = JSON.parse(rows[0].result) as Record<string, unknown>;
        console.info('[cron/nightly]', { ...result, ms: Date.now() - started });
    } catch (error) {
        console.error('[cron/nightly] failed', error);
    }

    // Doc 95: what players wrote in private about a game is deleted after 180 days.
    let notes: number | null = null;
    try {
        notes = await purgeOldNotes();
        console.info('[cron/nightly] old game notes deleted', notes);
    } catch (error) {
        console.error('[cron/nightly] game notes purge failed', error);
    }

    // Doc 140: comments under an article that were refused or taken back are deleted after 90 days.
    let comments: number | null = null;
    try {
        comments = await purgeDroppedComments();
        console.info('[cron/nightly] dropped news comments deleted', comments);
    } catch (error) {
        console.error('[cron/nightly] news comments purge failed', error);
    }

    // Doc 159: guide videos YouTube no longer clears go back to the queue; refused and withdrawn links are deleted after 90 days.
    if (youTubeReady()) {
        try {
            const back = await recheckGuides(askYouTube);
            if (back) guidesChanged();
            console.info('[cron/nightly] guide videos', { back, dropped: await purgeDroppedGuides() });
        } catch (error) {
            console.error('[cron/nightly] guide videos failed', error instanceof Error ? error.message.slice(0, 80) : 'unknown');
        }
    }

    // Doc 138: used-up codes and tokens, idle connections and old logs of the Claude connector.
    try {
        await purgeConnectors();
    } catch (error) {
        console.error('[cron/nightly] connector purge failed', error);
    }

    // Doc 96: Google Search Console numbers of the articles; skipped without a key. At most 15 seconds.
    let search: GscSync | { error: string };
    try {
        search = await syncSearchConsole();
        console.info('[cron/nightly] search console', search);
    } catch (error) {
        // A GscError is a safe word such as query_http_403; it never carries the key or Google's answer.
        search = { error: error instanceof GscError ? error.message : 'search_console_failed' };
        console.error('[cron/nightly] search console failed', error instanceof GscError ? error.message : error);
    }

    // The link check never blocks the scores above, and their failure does not stop it.
    let links: LinkRunSummary | { error: string } | null = null;
    try {
        links = await runNightlyLinkCheck(started + (maxDuration - LINK_MARGIN_S) * 1000);
        if ('demoted' in links && ((links.demoted ?? 0) > 0 || (links.restored ?? 0) > 0)) revalidateTag(CURATION_TAG);
        console.info('[cron/nightly] links', links);
    } catch (error) {
        console.error('[cron/nightly] link check failed', error);
        links = { error: 'link_check_failed' };
    }

    if (!result) return NextResponse.json({ ok: false, error: 'nightly_failed', search, links }, { status: 500 });
    return NextResponse.json({ ok: true, ...result, notes, comments, search, links, ms: Date.now() - started });
}

/** Seconds kept free at the end for recording the results and answering. */
const LINK_MARGIN_S = 8;

function authorized(given: string | null, expected: string): boolean {
    if (!given) return false;
    const a = Buffer.from(given);
    const b = Buffer.from(expected);
    return a.length === b.length && timingSafeEqual(a, b);
}
