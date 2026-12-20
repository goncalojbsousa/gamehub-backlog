import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioView } from './studio-view';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('studio', undefined, { locale }));

export default function StudioPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <StudioView />
            <Footer />
        </main>
    );
}
