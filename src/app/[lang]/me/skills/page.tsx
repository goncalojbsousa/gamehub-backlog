import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MySkillsView } from './my-skills-view';
import { ownGameCards } from '@/src/data/own-game-cards';
import { SKILL_START_GAME } from '@/src/data/own-game-picks';

export const metadata = { title: 'Hồ sơ kỹ năng — Game9K', robots: { index: false } };

export default function MySkillsPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <MySkillsView games={ownGameCards(Object.values(SKILL_START_GAME))} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
