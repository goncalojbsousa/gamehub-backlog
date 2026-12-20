import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { CopyrightView } from './copyright-view';
import { metadataFor, seoMetadata } from '@/src/lib/seo/meta';

export const generateMetadata = metadataFor((locale) => seoMetadata('copyright', undefined, { locale }));

/** `?game=` pre-fills the form; read on the server so the page is in the first HTML (useSearchParams left it empty). */
export default async function CopyrightPage({ searchParams }: { searchParams: Promise<{ game?: string | string[] }> }) {
    const { game } = await searchParams;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <CopyrightView phone={process.env.COPYRIGHT_CONTACT_PHONE ?? null} game={(Array.isArray(game) ? game[0] : game) ?? ''} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
