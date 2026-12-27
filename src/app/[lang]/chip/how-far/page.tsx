import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { langParam, metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { HowFarFrame } from './how-far-frame';

// The journey's words are Vietnamese and English (doc 148): hreflang lists those two.
export const generateMetadata = metadataFor((locale) => seoMetadata('chipHowFar', undefined, { locale, only: ['vi', 'en'] }));

/**
 * "Xa là bao xa?" (docs/nghiep-vu/148-xa-la-bao-xa.md): Chip's family flies from
 * Earth to the edge of the observable universe, distances to scale. A standalone
 * page in public/g/how-far/, framed like the holiday card.
 */
export default async function HowFarPage({ params }: { params: Promise<{ lang?: string }> }) {
    const vi = langParam(await params) === 'vi';
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <h1 className="sr-only">{vi ? 'Xa là bao xa? Chuyến bay cùng Chip' : 'How far is far? A flight with Chip'}</h1>
            <Navbar />
            <ChipTabs current="/chip/how-far" />
            <HowFarFrame />
            <Footer />
        </main>
    );
}
