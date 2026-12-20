import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { ChipFamily } from '@/src/components/chip-family/chip-family';

export const generateMetadata = metadataFor((locale) => seoMetadata('chipFamily', undefined, { locale }));

/** Họ nhà Cún, Chip's family tree (docs/nghiep-vu/42-ho-nha-cun.md). */
export default function ChipFamilyPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipFamily variant="page" />
            <Footer />
        </main>
    );
}
