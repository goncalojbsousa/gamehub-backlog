import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioView } from './studio-view';

export const metadata = { title: 'Cổng studio — Game9K', robots: { index: false } };

export default function StudioPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <StudioView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
