import type { Metadata } from 'next';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { readShare } from '@/src/lib/share/server';
import { requestBase, shareCopy, shareTarget } from '@/src/lib/share/meta';
import { ShareLanding } from './share-landing';
import { recapForShare } from '@/src/lib/recap/server';
import { recapCopy } from '@/src/lib/recap/copy';
import { journeyCard } from '@/src/lib/share/journey';

interface PageProps {
    params: Promise<{ code: string }>;
}

async function load(code: string) {
    return SHARE_CODE_RE.test(code) ? readShare(code).catch(() => null) : null;
}

/**
 * C1 · /s/{code}: the page link previews are built from. Crawlers read the
 * Open Graph tags (the image is ./opengraph-image); people are recorded as
 * visitors, then sent on to the game, the challenge or the recap.
 */
export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
    const { code } = await params;
    const link = await load(code);
    const shared = link?.kind === 'RECAP' ? await recapForShare(code).catch(() => null) : null;
    // H1 · J3: a stage card ("Nhóm … đã khám phá xong Mặt Trăng · chặng 2/10").
    const journey = link?.kind === 'JOURNEY' ? await journeyCard(link.score, link.nickname).catch(() => null) : null;
    const copy = shared ? recapCopy(shared.recap, shared.nickname) : journey ? journey : await shareCopy(link);
    return {
        metadataBase: await requestBase(),
        title: copy.title,
        description: copy.description,
        openGraph: { title: copy.title, description: copy.description, type: 'website', siteName: 'Game9K' },
        twitter: { card: 'summary_large_image', title: copy.title, description: copy.description },
        robots: { index: false, follow: false },
    };
}

export default async function SharePage({ params }: PageProps) {
    const { code } = await params;
    const link = await load(code);
    const copy = await shareCopy(link);
    return <ShareLanding code={code} known={Boolean(link)} target={shareTarget(link)} gameTitle={copy.gameTitle} journey={link?.kind === 'JOURNEY'} />;
}
