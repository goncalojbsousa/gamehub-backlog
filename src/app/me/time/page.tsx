import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MyTimeView } from './my-time-view';

export const metadata = { title: 'Thời gian chơi — Game9K', robots: { index: false } };

export default function MyTimePage() {
    return (
        <main className="relative min-h-screen bg-background pt-36 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyTimeView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
