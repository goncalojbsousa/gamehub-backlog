import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SEASONAL_EVENTS } from '@/src/lib/events/seasonal';
import { playableGames } from '@/src/lib/catalog/studio';
import type { PlayComboGame } from '@/src/data/playcombo';
import { vnDay } from '@/src/lib/player/ids';
import { EventsHub } from './events-hub';
import { eventsAround } from '@/src/lib/astro/events';
import { AstroCalendar } from '@/src/components/astro/astro-calendar';
import { langParam, metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { approvedSponsorsByEvent } from '@/src/lib/sponsors/server';
import { SPONSOR_EVENTS } from '@/src/lib/sponsors/rules';
import { HubSponsors } from './hub-sponsors';
import { JamShelf } from '@/src/components/jams/jam-shelf';

/**
 * Rebuilt every 10 minutes: the festive rows change with the catalogue, and the
 * day it was built for picks the spotlight (the browser's clock takes over after mount).
 */
export const revalidate = 600;

export const generateMetadata = metadataFor((locale) => seoMetadata('events', undefined, { locale }));

export default async function EventsPage({ params }: { params: Promise<{ lang?: string }> }) {
    const [games, locale] = await Promise.all([playableGames(), params.then(langParam)]);
    const byId = new Map(games.map((g) => [g.id, g]));
    const picks: Record<string, PlayComboGame[]> = Object.fromEntries(
        SEASONAL_EVENTS.map((e) => [e.slug, e.picks.map((id) => byId.get(id)).filter((g): g is PlayComboGame => g !== undefined).map((g) => ({ ...g, description: '' }))]),
    );
    const now = new Date();
    // Doc 36 · approved sponsors of every event, shown last ({} before the migration or without a database).
    const sponsors = await approvedSponsorsByEvent(SPONSOR_EVENTS.map((e) => e.slug));
    const calendar = eventsAround(now)
        .filter((e) => Date.parse(e.at) + 86_400_000 >= now.getTime())
        .map((e) => ({ ...e, announced: Date.parse(e.announceAt) <= now.getTime() }));
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            {/* S11 · The day the page was built for: the spotlight and the season's headline game are in the HTML. */}
            <EventsHub picks={picks} initialDay={vnDay()} />
            {/* Doc 70 · Game Jam Tết 2027: announced here from the start, its games from 30/01. */}
            <div className="container mx-auto mt-8 max-w-5xl px-4 lg:px-8">
                <JamShelf locale={locale} />
            </div>
            {/* A2 · Hẹn giờ thiên văn: real events worked out ahead, a countdown for each one announced. */}
            <div className="mt-10">
                <AstroCalendar events={calendar} />
            </div>
            <HubSponsors byEvent={sponsors} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
