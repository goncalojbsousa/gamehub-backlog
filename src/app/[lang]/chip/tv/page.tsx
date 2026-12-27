import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { TvView } from './tv-view';

export const generateMetadata = metadataFor((locale) => seoMetadata('chipTv', undefined, { locale }));

/** Tivi của Chip (docs/nghiep-vu/146-tivi-cua-chip.md): a sentence becomes a cartoon starring Chip. */
export default function ChipTvPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip/tv" width="max-w-6xl px-3 sm:px-4 lg:px-8" />
            <TvView />
            <Footer />
        </main>
    );
}
