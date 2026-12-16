import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { publicRounds } from '@/src/lib/launchpad/server';
import { LaunchpadHome } from './launchpad-home';

export const metadata = {
    title: 'Launchpad: cùng làm phiên bản tiếp theo | Game9K',
    description: 'Kế hoạch từng phiên bản của game trên Game9K: mục tiêu, kinh phí, các mốc và kết quả.',
};
export const revalidate = 60;

export default async function LaunchpadPage() {
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <LaunchpadHome rounds={await publicRounds()} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
