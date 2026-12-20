import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioRulesView } from './rules-view';

import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('studioRules', undefined, { locale }));

export default function StudioRulesPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <StudioRulesView />
            <Footer />
        </main>
    );
}
