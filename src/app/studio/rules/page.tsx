import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioRulesView } from './rules-view';

export const metadata = {
    title: 'Quy tắc G9K cho game của studio | Game9K',
    description: 'Bộ quy tắc đánh số G9K-1 … G9K-13 mà mọi game do studio gửi lên Game9K phải đạt, và ngưỡng của thử nghiệm mềm.',
};

export default function StudioRulesPage() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <StudioRulesView />
            <Footer />
        </main>
    );
}
