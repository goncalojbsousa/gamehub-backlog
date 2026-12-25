import { ImageResponse } from 'next/og';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { readShare } from '@/src/lib/share/server';
import { requestBase, shareCopy, shareGame } from '@/src/lib/share/meta';
import { loadFont, loadImage } from '@/src/lib/og/assets';
import { shareCover } from '@/src/lib/og/cover';
import { recapForShare } from '@/src/lib/recap/server';
import { recapImage } from '@/src/lib/recap/card';
import { passportForShare } from '@/src/lib/year-passport/server';
import { passportImage } from '@/src/lib/year-passport/card';
import { journeyCard } from '@/src/lib/share/journey';
import { journeyImage } from './journey-image';
import { momentOf } from '@/src/lib/astro/server';
import { momentCopy } from '@/src/lib/astro/copy';
import { astroImage } from './astro-image';
import { seasonCopy } from '@/src/lib/love-season/copy';
import { seasonImage } from './season-image';
import { orbitOf } from '@/src/lib/astro/orbit-lab-server';
import { orbitCopy } from '@/src/lib/astro/orbit-copy';
import { orbitImage } from './orbit-image';
import { sharedIdea } from '@/src/lib/game-voice/share';
import { ideaImage } from './idea-image';
import { OgLogo } from '@/src/lib/og/logo';
import { newsOgImage, sharedNews } from '@/src/lib/news/articles';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Game9K';

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
    const { code } = await params;
    const link = SHARE_CODE_RE.test(code) ? await readShare(code).catch(() => null) : null;
    if (link?.kind === 'RECAP') {
        const shared = await recapForShare(code).catch(() => null);
        if (shared) return recapImage(shared.recap, shared.nickname, 'og');
    }
    if (link?.kind === 'PASSPORT') {
        const shared = await passportForShare(code).catch(() => null);
        if (shared) return passportImage(shared.passport, shared.name, 'og');
    }
    if (link?.kind === 'JOURNEY') {
        const card = await journeyCard(link.score, link.nickname).catch(() => null);
        if (card) return journeyImage(card, size);
    }
    if (link?.kind === 'ASTRO') {
        const moment = await momentOf(link.score).catch(() => null);
        if (moment) return astroImage(momentCopy(moment.event, link.nickname), moment.event, size);
    }
    if (link?.kind === 'SEASON' && link.score !== null) {
        const card = seasonCopy(link.score, link.nickname);
        if (card) return seasonImage(card, size);
    }
    if (link?.kind === 'ORBIT') {
        const orbit = await orbitOf(link.score).catch(() => null);
        if (orbit) return orbitImage(orbitCopy(orbit.preset, orbit.outcome, link.nickname), orbit.preset, orbit.bodies, size);
    }
    if (link?.kind === 'IDEA') {
        const idea = await sharedIdea(link.score);
        if (idea) return ideaImage(idea.card, idea.game, size);
    }
    // An article of Bài Viết từ Chip: its ready-made 1200×630 picture, title included (tools/news/build-images.mjs).
    const news = sharedNews(link);
    const newsPicture = news ? await loadImage(new URL(newsOgImage(news, 'vi'), await requestBase()).toString()) : null;
    if (newsPicture) {
        // eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text
        return new ImageResponse(<img src={newsPicture} width={1200} height={630} />, size);
    }
    const game = await shareGame(link);
    const copy = await shareCopy(link);
    const score = link?.score !== null && link?.score !== undefined && link.kind !== 'GAME' ? link.score.toLocaleString('vi-VN') : null;
    const headline = link?.kind === 'CHALLENGE' ? 'Bạn vượt được không?' : score ? 'điểm' : 'Chơi ngay, không cần cài đặt';
    const picture = game ? shareCover(game.image) : null;
    const cover = picture ? await loadImage(new URL(picture.url, await requestBase()).toString()) : null;
    const name = copy.gameTitle ?? 'Hơn 1.970 game chọn lọc';
    // Every letter the card may show: the font is fetched with these only.
    const text = `GAME9K điểm Chơi ngay, không cần cài đặt ${name} ${score ?? ''} ${headline} ${link?.nickname ?? 'Bạn của bạn'} thách bạn 0123456789.`;
    const font = await loadFont(text);

    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', background: 'linear-gradient(135deg, #0b1026 0%, #1e1b4b 55%, #1e3a8a 100%)', color: 'white', fontFamily: font ? 'Vietnam' : 'sans-serif', padding: 56 }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingRight: 40 }}>
                    <div style={{ display: 'flex' }}>
                        <OgLogo height={56} />
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {link?.kind === 'CHALLENGE' ? (
                            <div style={{ display: 'flex', fontSize: 34, color: '#bfdbfe' }}>{`${link.nickname ?? 'Bạn của bạn'} thách bạn`}</div>
                        ) : null}
                        <div style={{ display: 'flex', fontSize: copy.gameTitle && copy.gameTitle.length > 24 ? 52 : 64, lineHeight: 1.1, marginTop: 8 }}>
                            {name}
                        </div>
                        {score ? (
                            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 24 }}>
                                <span style={{ fontSize: 120, lineHeight: 1 }}>{score}</span>
                                <span style={{ fontSize: 40, marginLeft: 16, color: '#bfdbfe' }}>điểm</span>
                            </div>
                        ) : null}
                        <div style={{ display: 'flex', fontSize: 36, marginTop: 20, color: '#fde68a' }}>{link?.kind === 'CHALLENGE' || !score ? headline : 'Chơi ngay, không cần cài đặt'}</div>
                    </div>
                </div>
                {cover ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={cover} width={420} height={420} style={{ alignSelf: 'center', borderRadius: 32, objectFit: 'cover', boxShadow: '0 20px 60px rgba(0,0,0,0.4)' }} alt="" />
                ) : null}
            </div>
        ),
        { ...size, fonts: font ? [{ name: 'Vietnam', data: font, weight: 700, style: 'normal' }] : undefined }
    );
}
