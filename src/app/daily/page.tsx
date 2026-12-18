import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { DailyView } from './daily-view';
import { seoMetadata } from '@/src/lib/seo/meta';

export const metadata = seoMetadata('daily');

export default function DailyPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <DailyView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
