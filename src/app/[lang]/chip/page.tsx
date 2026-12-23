import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import dynamic from 'next/dynamic';
import { ChipPhone, type MissionCovers } from './chip-phone';
import { AskEntry } from '@/src/components/chip-ask/ask-entry';
import { ownGames } from '@/src/data/own-games';
import { CHIP_DAYS } from '@/src/lib/chip/days';
import { GarageEntry } from '@/src/components/chip/garage-entry';

/** Họ nhà Cún below the phone (docs/nghiep-vu/42): its own chunk, so the phone loads as before. */
const ChipFamily = dynamic(() => import('@/src/components/chip-family/chip-family').then((m) => m.ChipFamily));

const COVERS: MissionCovers = Object.fromEntries(ownGames.filter((g) => CHIP_DAYS.some((d) => d.game === g.id)).map((g) => [g.id, g.image]));

export const generateMetadata = metadataFor((locale) => seoMetadata('chip', undefined, { locale }));

/** Điện thoại của Chip (docs/nghiep-vu/31-dien-thoai-cua-chip.md). */
export default function ChipPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip" width="max-w-5xl px-3 sm:px-4 lg:px-8" />
            <ChipPhone covers={COVERS} />
            <AskEntry />
            <GarageEntry />
            <ChipFamily variant="section" />
            <Footer />
        </main>
    );
}
