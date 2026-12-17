import { Suspense } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { FriendsView } from './friends-view';

export const metadata = { title: 'Nhóm bạn — Game9K', robots: { index: false } };

export default function FriendsPage() {
    return (
        <main className="relative min-h-screen bg-terra-page pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <Suspense>
                <FriendsView />
            </Suspense>
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
