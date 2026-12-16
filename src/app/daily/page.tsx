import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { DailyView } from './daily-view';

export const metadata = {
    title: 'Thử thách hôm nay — Game9K',
    description: 'Mỗi ngày một game, một mục tiêu nhỏ. Hoàn thành để nhận +20 XP và giữ chuỗi ngày.',
};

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
