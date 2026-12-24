import type { Metadata } from 'next';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { readShare } from '@/src/lib/share/server';
import { requestBase, shareCopy, shareTarget } from '@/src/lib/share/meta';
import { ShareLanding } from './share-landing';
import { recapForShare } from '@/src/lib/recap/server';
import { recapCopy } from '@/src/lib/recap/copy';
import { passportForShare } from '@/src/lib/year-passport/server';
import { passportCopy } from '@/src/lib/year-passport/card';
import { journeyCard } from '@/src/lib/share/journey';
import { momentOf } from '@/src/lib/astro/server';
import { momentCopy } from '@/src/lib/astro/copy';
import { seasonCopy } from '@/src/lib/love-season/copy';
import { orbitOf } from '@/src/lib/astro/orbit-lab-server';
import { sharedIdea } from '@/src/lib/game-voice/share';
import { orbitCopy } from '@/src/lib/astro/orbit-copy';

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
    // A2: a moment card ("… đã ở đó: Sao Hỏa xung đối · 19/02/2027 22:42 giờ Việt Nam").
    const moment = link?.kind === 'ASTRO' ? await momentOf(link.score).catch(() => null) : null;
    // "Mùa Giáng Sinh": a completed chapter ("… đã hoàn thành “Ánh sáng” · Mùa Giáng Sinh").
    const season = link?.kind === 'SEASON' && link.score !== null ? seasonCopy(link.score, link.nickname) : null;
    // Phòng thí nghiệm quỹ đạo: an orbit card ("… vừa thử một quỹ đạo · Quỹ đạo hình số 8: cả ba vẫn ở cùng nhau tới cuối").
    const orbit = link?.kind === 'ORBIT' ? await orbitOf(link.score).catch(() => null) : null;
    // Doc 95: an idea of one game, in the team's words ("Game thủ Game9K mong: …").
    const idea = link?.kind === 'IDEA' ? await sharedIdea(link.score) : null;
    // Hộ chiếu Game9K (doc 132): null once its maker may no longer share it.
    const passport = link?.kind === 'PASSPORT' ? await passportForShare(code).catch(() => null) : null;
    const copy = shared
        ? recapCopy(shared.recap, shared.nickname)
        : passport
          ? passportCopy(passport.passport, passport.name)
        : journey
          ? journey
          : moment
            ? momentCopy(moment.event, link?.nickname ?? null)
            : orbit
              ? orbitCopy(orbit.preset, orbit.outcome, link?.nickname ?? null)
              : season
                ? season
                : idea
                  ? idea.card
                  : await shareCopy(link);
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
    const moment = link?.kind === 'ASTRO' ? await momentOf(link.score).catch(() => null) : null;
    const idea = link?.kind === 'IDEA' ? await sharedIdea(link.score) : null;
    const target = moment ? `/events/sky/${moment.event.id}` : (idea?.href ?? shareTarget(link));
    return <ShareLanding code={code} known={Boolean(link)} target={target} gameTitle={idea?.game ?? copy.gameTitle} journey={link?.kind === 'JOURNEY' || link?.kind === 'ASTRO' || link?.kind === 'ORBIT' || link?.kind === 'SEASON'} />;
}
