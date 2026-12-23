import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MyNotebookView } from './my-notebook-view';

export const metadata = { title: 'Sổ tay học tập — Game9K', robots: { index: false } };

export default function MyNotebookPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyNotebookView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
