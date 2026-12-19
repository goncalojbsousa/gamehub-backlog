import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { seoMetadata } from '@/src/lib/seo/meta';
import { ChipHome } from './chip-home';

export const metadata = seoMetadata('chipHome');

/** Nhà của Chíp (docs/nghiep-vu/45-nuoi-chip.md, giai đoạn 1). */
export default function ChipHomePage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChipHome />
            <Footer />
        </main>
    );
}
