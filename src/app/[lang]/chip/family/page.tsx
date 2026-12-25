import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { ChipTabs } from '@/src/components/chip/chip-tabs';
import { View3D } from '@/src/components/chip-3d/view-3d';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { ChipFamily } from '@/src/components/chip-family/chip-family';

export const generateMetadata = metadataFor((locale) => seoMetadata('chipFamily', undefined, { locale }));

/** Họ nhà Cún, Chip's family tree (docs/nghiep-vu/42-ho-nha-cun.md). */
export default function ChipFamilyPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipTabs current="/chip/family" width="max-w-6xl px-3 sm:px-4 lg:px-8" />
            <View3D layout="family" width="max-w-6xl px-3 sm:px-4 lg:px-8">
                <ChipFamily variant="page" />
            </View3D>
            <Footer />
        </main>
    );
}
