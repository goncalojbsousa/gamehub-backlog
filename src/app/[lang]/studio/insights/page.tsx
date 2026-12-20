import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { InsightsView } from './insights-view';

export const metadata = { title: 'Số liệu thị trường | Game9K Studio', robots: { index: false } };

export default function Page() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <InsightsView />
            <Footer />
        </main>
    );
}
