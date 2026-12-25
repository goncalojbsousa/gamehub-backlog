import type { Metadata } from 'next';
import { ConnectionsView } from '@/src/components/connector/connections-view';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';

export const metadata: Metadata = { title: 'Kết nối với Claude — Game9K', robots: { index: false } };

/** /me/connections (docs/nghiep-vu/138 mục 4.2). */
export default function ConnectionsPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <div className="mx-auto w-full max-w-6xl px-4 py-6 lg:px-6">
                <ConnectionsView />
            </div>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
