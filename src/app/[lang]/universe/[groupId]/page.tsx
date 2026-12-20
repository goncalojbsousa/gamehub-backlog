import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { VisitView } from './visit-view';

export const metadata = { title: 'Ghé thăm hành tinh — Game9K', robots: { index: false } };

/** N10 · Ghé thăm: look only. Knowing the address does not open the group; an invite code does. */
export default async function VisitPage({ params }: { params: Promise<{ groupId: string }> }) {
    const { groupId } = await params;
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <VisitView id={groupId} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
