import { Navbar } from '@/src/components/navbar/navbar';
import { Footer } from '@/src/components/footer';
import { MySkillsView } from './my-skills-view';

export const metadata = { title: 'Hồ sơ kỹ năng — Game9K', robots: { index: false } };

export default function MySkillsPage() {
    return (
        <main className="relative min-h-screen bg-background pt-36 sm:pt-32 lg:pt-24">
            <Navbar />
            <MySkillsView />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
