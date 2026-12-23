import type { Metadata } from 'next';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { readShare } from '@/src/lib/share/server';
import { requestBase, shareCopy, shareGame } from '@/src/lib/share/meta';
import { Footer } from '@/src/components/footer';
import { Navbar } from '@/src/components/navbar/navbar';
import { ChallengeView } from './challenge-view';

interface PageProps {
    params: Promise<{ code: string }>;
}

async function load(code: string) {
    if (!SHARE_CODE_RE.test(code)) return null;
    const link = await readShare(code).catch(() => null);
    return link?.kind === 'CHALLENGE' ? link : null;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { code } = await params;
    const copy = await shareCopy(await load(code));
    return {
        metadataBase: await requestBase(),
        title: copy.title,
        description: copy.description,
        openGraph: { title: copy.title, description: copy.description, images: [{ url: `/s/${code}/opengraph-image`, width: 1200, height: 630 }] },
        robots: { index: false, follow: false },
    };
}

/** C2 · A challenge: "{name} đạt {score} ở {game}. Bạn vượt được không?" */
export default async function ChallengePage({ params }: PageProps) {
    const { code } = await params;
    const link = await load(code);
    const game = await shareGame(link);
    return (
        <main className="relative min-h-screen bg-background pt-20 sm:pt-32 lg:pt-24">
            <Navbar />
            <ChallengeView link={link} game={game ? { id: game.id, title: game.title, image: game.image } : null} />
            <div className="mt-16">
                <Footer />
            </div>
        </main>
    );
}
