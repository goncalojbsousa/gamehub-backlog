import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioTermsView } from './terms-view';

import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('studioTerms', undefined, { locale }));

export default function StudioTermsPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <StudioTermsView />
            <Footer />
        </main>
    );
}
