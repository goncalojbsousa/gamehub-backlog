import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { LabView } from '@/src/components/orbit-lab/lab-view';

import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('orbitLab', undefined, { locale }));

/** Phòng thí nghiệm quỹ đạo · the lab of the player's own ship (guest or account). */
export default function PlayerLabPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <LabView />
            <Footer />
        </main>
    );
}
