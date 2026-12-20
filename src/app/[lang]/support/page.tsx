import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';
import { SupportPage } from './support-page';

export const generateMetadata = metadataFor((locale) => seoMetadata('support', undefined, { locale }));

/** Static: no data, no account; the wording follows the player's language in the browser. */
export default function Page() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <SupportPage />
            <Footer />
        </main>
    );
}
