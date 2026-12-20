import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { ChipHome } from './chip-home';
import { CHIP_LAUNCH_BOOT } from '@/src/components/play/chip-launch/shared';

export const generateMetadata = metadataFor((locale) => seoMetadata('chipHome', undefined, { locale }));

/** Nhà của Chip (docs/nghiep-vu/45-nuoi-chip.md, giai đoạn 1). */
export default function ChipHomePage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            {/* Folds the Chip launch card before the first paint if the player folded it before. */}
            <script dangerouslySetInnerHTML={{ __html: CHIP_LAUNCH_BOOT }} />
            <Navbar />
            <ChipTabs current="/chip/home" />
            <ChipHome />
            <Footer />
        </main>
    );
}
