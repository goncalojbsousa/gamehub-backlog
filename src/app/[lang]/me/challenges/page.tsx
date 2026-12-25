import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MyChallengesView } from './my-challenges-view';
import { ownGameCards } from '@/src/data/own-game-cards';
import { CHALLENGE_GAMES } from '@/src/data/own-game-picks';

export const metadata = { title: 'Thách đấu của tôi — Game9K', robots: { index: false } };

export default function MyChallengesPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyChallengesView games={ownGameCards(CHALLENGE_GAMES)} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
