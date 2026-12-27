import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { BakeryView } from './bakery-view';

export const generateMetadata = metadataFor((locale) => seoMetadata('chipBakery', undefined, { locale }));

/** Tiệm bánh nhà Chip (docs/nghiep-vu/145-tiem-banh-chip.md): cakes shaped like Chip's family, garage and station. */
export default function BakeryPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip/bakery" width="max-w-6xl px-3 sm:px-4 lg:px-8" />
            <BakeryView />
            <Footer />
        </main>
    );
}
