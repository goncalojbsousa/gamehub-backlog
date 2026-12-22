import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { StarterKitView } from './starter-kit-view';

export const generateMetadata = metadataFor((locale) => seoMetadata('studioStarterKit', undefined, { locale }));

export default function StudioStarterKitPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <StarterKitView />
            <Footer />
        </main>
    );
}
