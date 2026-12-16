import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioTermsView } from './terms-view';

export const metadata = { title: 'Điều khoản dành cho studio | Game9K' };

export default function StudioTermsPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <StudioTermsView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
