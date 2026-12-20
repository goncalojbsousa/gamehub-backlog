import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import dynamic from 'next/dynamic';
import { ChipPhone } from './chip-phone';
import { GarageEntry } from '@/src/components/chip/garage-entry';

/** Họ nhà Cún below the phone (docs/nghiep-vu/42): its own chunk, so the phone loads as before. */
const ChipFamily = dynamic(() => import('@/src/components/chip-family/chip-family').then((m) => m.ChipFamily));

export const generateMetadata = metadataFor((locale) => seoMetadata('chip', undefined, { locale }));

/** Điện thoại của Chip (docs/nghiep-vu/31-dien-thoai-cua-chip.md). */
export default function ChipPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipPhone />
            <GarageEntry />
            <ChipFamily variant="section" />
            <Footer />
        </main>
    );
}
