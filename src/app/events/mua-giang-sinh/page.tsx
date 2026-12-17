import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SeasonView } from '@/src/components/love-season/season-view';
import { seasonMoments, skyMoments } from '@/src/lib/love-season/sky';
import { SEASON_META } from '@/src/lib/love-season/copy';

/**
 * Sự kiện "Mùa Giáng Sinh" (docs/nghiep-vu/28-mua-giang-sinh.md). The calendar and the real sky
 * moments are in the HTML (worked out by src/lib/astro on the server); the player's progress loads
 * after the page.
 */
export const revalidate = 3600;

export const metadata: Metadata = {
    title: SEASON_META.title,
    description: SEASON_META.description,
    openGraph: { title: SEASON_META.title, description: SEASON_META.description, type: 'website', siteName: 'Game9K' },
};

export default function LoveSeasonPage() {
    const all = skyMoments();
    const tet = all.find((m) => m.kind === 'eclipse') ?? null;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <SeasonView moments={seasonMoments(all)} tet={tet} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
