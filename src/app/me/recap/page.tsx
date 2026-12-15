import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MyRecapView } from './my-recap-view';

export const metadata = { title: 'Tổng kết — Game9K', robots: { index: false } };

export default function MyRecapPage() {
    return (
        <main className="relative min-h-screen bg-background pt-36 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyRecapView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
