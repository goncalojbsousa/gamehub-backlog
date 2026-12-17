import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioTermsView } from './terms-view';

export const metadata = { title: 'Điều khoản dành cho studio | Game9K' };

export default function StudioTermsPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <StudioTermsView />
            <Footer />
        </main>
    );
}
