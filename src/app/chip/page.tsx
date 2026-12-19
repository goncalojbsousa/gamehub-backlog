import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { seoMetadata } from '@/src/lib/seo/meta';
import { ChipPhone } from './chip-phone';
import { GarageEntry } from '@/src/components/chip/garage-entry';

export const metadata = seoMetadata('chip');

/** Điện thoại của Chíp (docs/nghiep-vu/31-dien-thoai-cua-chip.md). */
export default function ChipPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipPhone />
            <GarageEntry />
            <Footer />
        </main>
    );
}
