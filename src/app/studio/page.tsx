import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { StudioView } from './studio-view';

export const metadata = { title: 'Đưa game HTML5 lên Game9K | Cổng studio', description: 'Studio gửi game miễn phí, giữ bản quyền, không độc quyền, có kết quả kiểm tra trong 5 ngày làm việc.' };

export default function StudioPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <StudioView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
