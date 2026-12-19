import { Suspense } from 'react';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { FriendsView } from '../friends/friends-view';
import { ChipTalkFamily } from '@/src/components/chip-talk/family-entry';

export const metadata = { title: 'Nhóm gia đình — Game9K', robots: { index: false } };

export default function FamilyPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <Suspense>
                <FriendsView kind="FAMILY" />
            </Suspense>
            {/* Hỏi Chip for parents (doc 39): preview every answer, turn it off on this device. */}
            <ChipTalkFamily />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
