import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { StudioLaunchpad } from './studio-launchpad';

export const metadata = { title: 'Kế hoạch phiên bản | Game9K', robots: { index: false } };

export default function Page() {
    return (
        <main className="relative min-h-screen bg-background">
            <Navbar />
            <StudioLaunchpad />
            <Footer />
        </main>
    );
}
