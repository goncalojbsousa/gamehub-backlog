import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { BuildsView } from './builds-view';

export const metadata = { title: 'Bản cập nhật — Game9K Studio', robots: { index: false } };

export default async function StudioGameBuildsPage({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <BuildsView slug={slug} />
            <Footer />
        </main>
    );
}
