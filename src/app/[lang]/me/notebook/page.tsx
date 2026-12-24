import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MyNotebookView } from './my-notebook-view';
import { ownGames } from '@/src/data/own-games';
import { ownGameCards } from '@/src/data/own-game-cards';
import { EDU_SUBJECTS, EDUCATION_GAMES, type EduSubject } from '@/src/data/education';

export const metadata = { title: 'Sổ tay học tập — Game9K', robots: { index: false } };

const GAMES = ownGameCards(ownGames.map((g) => g.id));
// The first subject that lists a game is its subject.
const SUBJECTS = Object.fromEntries([...EDU_SUBJECTS].reverse().flatMap((s) => EDUCATION_GAMES[s].map((id) => [id, s]))) as Record<string, EduSubject>;

export default function MyNotebookPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <MyNotebookView games={GAMES} subjects={SUBJECTS} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
