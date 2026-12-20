import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MyJourney } from '@/src/components/journey/hub/my-journey';

export const metadata = { title: 'Hành trình của bạn — Game9K', robots: { index: false } };

/** H1 · Tàu một người: every player has one, guests too (tài liệu 23, mục 0). */
export default function JourneyPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyJourney />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
