import { notFound } from 'next/navigation';
import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { FIRST_PASSPORT_YEAR } from '@/src/lib/year-passport/window';
import { MyPassportView } from './my-passport-view';

export const metadata = { title: 'Hộ chiếu Game9K', robots: { index: false } };

/** Doc 132 · the player's own year as a passport. The page is the same for everyone; the numbers load after. */
export default async function MyPassportPage({ params }: { params: Promise<{ year: string }> }) {
    const { year } = await params;
    if (!/^20\d\d$/.test(year) || Number(year) < FIRST_PASSPORT_YEAR) notFound();
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyPassportView year={Number(year)} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
