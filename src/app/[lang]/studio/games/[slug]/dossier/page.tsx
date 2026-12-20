import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { DossierView } from './dossier-view';

export const metadata = { title: 'Hồ sơ ra mắt — Game9K Studio', robots: { index: false, follow: false } };

/** G4 · `/studio/games/[slug]/dossier`: a printable launch dossier (print → "Save as PDF"). */
export default async function DossierPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    return (
        <main className="relative min-h-screen bg-background print:bg-white">
            <div className="print:hidden">
                <Navbar />
            </div>
            <DossierView slug={slug} />
            <div className="print:hidden">
                <Footer />
            </div>
        </main>
    );
}
