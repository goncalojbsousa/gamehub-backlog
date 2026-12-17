import type { Metadata } from 'next';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { FourSignalsView } from '@/src/components/four-signals/four-signals-view';
import { campaignMoments, skyMoments } from '@/src/lib/four-signals/sky';
import { SIGNALS_META } from '@/src/lib/four-signals/copy';

/**
 * Chiến dịch "Bốn tín hiệu" (docs/nghiep-vu/28-chien-dich-bon-tin-hieu.md). The calendar and the
 * sky moments are in the HTML (worked out by src/lib/astro on the server); the player's progress
 * loads after the page.
 */
export const revalidate = 3600;

export const metadata: Metadata = {
    title: SIGNALS_META.title,
    description: SIGNALS_META.description,
    openGraph: { title: SIGNALS_META.title, description: SIGNALS_META.description, type: 'website', siteName: 'Game9K' },
};

export default function FourSignalsPage() {
    const all = skyMoments();
    const tet = all.find((m) => m.kind === 'eclipse') ?? null;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <FourSignalsView moments={campaignMoments(all)} tet={tet} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
