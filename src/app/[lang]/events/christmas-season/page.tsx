import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SeasonView } from '@/src/components/love-season/season-view';
import { seasonMoments, skyMoments } from '@/src/lib/love-season/sky';
import { SEASON_META } from '@/src/lib/love-season/copy';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { approvedSponsors } from '@/src/lib/sponsors/server';
import { EventSponsors } from '@/src/components/events/event-sponsors';
import { SEASON_PATH, SEASON_SLUG } from '@/src/lib/love-season/campaign';

/**
 * Sự kiện "Mùa Giáng Sinh" (docs/nghiep-vu/28-mua-giang-sinh.md). The calendar and the real sky
 * moments are in the HTML (worked out by src/lib/astro on the server); the player's progress loads
 * after the page.
 */
export const revalidate = 3600;

export const generateMetadata = metadataFor((locale) => seoMetadata('christmasSeason', undefined, { locale, path: SEASON_PATH, maxDescription: 300 }));

export default async function LoveSeasonPage() {
    const all = skyMoments();
    const tet = all.find((m) => m.kind === 'eclipse') ?? null;
    // Doc 36 · approved sponsors of the season ([] before the migration or without a database).
    const sponsors = await approvedSponsors(SEASON_SLUG);
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <SeasonView moments={seasonMoments(all)} tet={tet} />
            {sponsors.length ? (
                <div className="container mx-auto max-w-6xl px-4 lg:px-8">
                    <EventSponsors groups={[{ sponsors }]} />
                </div>
            ) : null}
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
