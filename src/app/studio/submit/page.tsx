import { Suspense } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { SubmitView } from './submit-view';

export const metadata = { title: 'Nộp game — Game9K', robots: { index: false } };

export default function StudioSubmitPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <Suspense>
                <SubmitView />
            </Suspense>
            <Footer />
        </main>
    );
}
