import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { CHRISTMAS_2026, findSeasonalEvent, SEASONAL_EVENTS } from '@/src/lib/events/seasonal';
import { playableGames } from '@/src/lib/catalog/studio';
import { vnDay } from '@/src/lib/player/ids';
import { EventView } from './event-view';
import { langParam, pageMeta, pageText } from '@/src/lib/seo/meta';
import type { TranslationKey } from '@/src/constants/translations';
import { SeasonParentLink } from '@/src/components/love-season/season-banner';
import { approvedSponsors } from '@/src/lib/sponsors/server';
import { JamShelf } from '@/src/components/jams/jam-shelf';
import { JAM_TET_2027 } from '@/src/lib/jams/rules';

/** Every event is known at build time; its numbers load in the browser. */
export const generateStaticParams = () => SEASONAL_EVENTS.map(({ slug }) => ({ slug }));

/** S11 · Rebuilt every 10 minutes so the season's headline game shows (and goes) with the day, in the HTML. */
export const revalidate = 600;

interface PageProps {
    params: Promise<{ slug: string; lang?: string }>;
}

/** Title and description keys of each event in the catalogue (12 languages); `meta` stays the Vietnamese source. */
const EVENT_SEO: Record<string, { title: TranslationKey; description: TranslationKey }> = {
    'christmas-2026': { title: 'seo.event.christmas2026.title', description: 'seo.event.christmas2026.description' },
    'lunar-new-year-2027': { title: 'seo.event.lunarNewYear2027.title', description: 'seo.event.lunarNewYear2027.description' },
};

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const p = await params;
    const event = findSeasonalEvent(p.slug);
    if (!event) return { title: 'Game9K', robots: { index: false } };
    const locale = langParam(p);
    const keys = EVENT_SEO[event.slug];
    return pageMeta({
        title: keys ? pageText(locale, keys.title) : event.meta.title,
        description: keys ? pageText(locale, keys.description) : event.meta.description,
        path: `/events/${event.slug}`,
        locale,
    });
}

export default async function EventPage({ params }: PageProps) {
    const p = await params;
    const { slug } = p;
    const event = findSeasonalEvent(slug);
    if (!event) notFound();
    // The headline game only if it is still playable (an admin can hide any game).
    const featureTitle = event.featured ? (await playableGames()).find((g) => g.id === event.featured?.id)?.title : undefined;
    // Doc 36 · approved sponsors of this event ([] before the migration or without a database).
    const sponsors = await approvedSponsors(slug);
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            {/* "Giáng Sinh 2026" is the daily-game part of "Mùa Giáng Sinh": a way back to the season. */}
            {slug === CHRISTMAS_2026.slug ? (
                <div className="container mx-auto max-w-5xl px-4 pt-4 lg:px-8">
                    <SeasonParentLink />
                </div>
            ) : null}
            <EventView
                slug={slug}
                initialDay={vnDay()}
                featureTitle={featureTitle}
                sponsors={sponsors}
                // Doc 70 · the "Jam Tết" shelf, drawn on the server, under the headline game of the Tết page.
                jamShelf={slug === JAM_TET_2027.eventSlug ? <JamShelf locale={langParam(p)} className="mt-6" /> : null}
            />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
