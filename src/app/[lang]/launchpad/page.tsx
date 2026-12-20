import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { publicRounds } from '@/src/lib/launchpad/server';
import { LaunchpadHome } from './launchpad-home';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('launchpad', undefined, { locale }));
export const revalidate = 60;

export default async function LaunchpadPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <LaunchpadHome rounds={await publicRounds()} />
            <Footer />
        </main>
    );
}
