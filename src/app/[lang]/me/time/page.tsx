import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MyTimeView } from './my-time-view';
import { ownGameCards } from '@/src/data/own-game-cards';
import { QUICK_GAME } from '@/src/data/own-game-picks';

export const metadata = { title: 'Thời gian chơi — Game9K', robots: { index: false } };

export default function MyTimePage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyTimeView quick={ownGameCards([QUICK_GAME])[0]} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
