import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { SubmitPage } from './submit-page';

// Public since 21/12/2026: the criteria are in the HTML, the form needs a signed-in adult.
export const generateMetadata = metadataFor((locale) => seoMetadata('studioSubmit', undefined, { locale }));

export default function StudioSubmitPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <SubmitPage />
            <Footer />
        </main>
    );
}
