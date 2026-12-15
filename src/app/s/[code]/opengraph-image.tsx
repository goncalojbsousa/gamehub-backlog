import { ImageResponse } from 'next/og';
import { getPlayComboGame } from '@/src/data/playcombo-games';
import { cardImageUrl } from '@/src/data/playcombo';
import { SHARE_CODE_RE } from '@/src/lib/player/ids';
import { readShare } from '@/src/lib/share/server';
import { shareCopy } from '@/src/lib/share/meta';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Game9K';

/** Vietnamese needs glyphs the default font lacks: load just the ones used. */
async function loadFont(text: string): Promise<ArrayBuffer | null> {
    try {
        const css = await (
            await fetch(`https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@700&text=${encodeURIComponent(text)}`)
        ).text();
        const url = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/)?.[1];
        return url ? await (await fetch(url)).arrayBuffer() : null;
    } catch {
        return null;
    }
}

async function loadImage(url: string): Promise<string | null> {
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(3000) });
        if (!res.ok) return null;
        const type = res.headers.get('content-type') ?? 'image/jpeg';
        return `data:${type};base64,${Buffer.from(await res.arrayBuffer()).toString('base64')}`;
    } catch {
        return null;
    }
}

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
    const { code } = await params;
    const link = SHARE_CODE_RE.test(code) ? await readShare(code).catch(() => null) : null;
    const game = link?.gameSlug ? getPlayComboGame(link.gameSlug) : null;
    const copy = shareCopy(link);
    const score = link?.score !== null && link?.score !== undefined && link.kind !== 'GAME' ? link.score.toLocaleString('vi-VN') : null;
    const headline = link?.kind === 'CHALLENGE' ? 'Bạn vượt được không?' : score ? 'điểm' : 'Chơi ngay, không cần cài đặt';
    const cover = game?.image ? await loadImage(cardImageUrl(game.image, 600)) : null;
    const text = `GAME9K điểm ${copy.gameTitle ?? ''} ${score ?? ''} ${headline} ${link?.nickname ?? 'Bạn của bạn'} thách bạn 0123456789.`;
    const font = await loadFont(text);

    return new ImageResponse(
        (
            <div style={{ width: '100%', height: '100%', display: 'flex', background: 'linear-gradient(135deg, #1e1b4b 0%, #4c1d95 55%, #7c3aed 100%)', color: 'white', fontFamily: font ? 'Vietnam' : 'sans-serif', padding: 56 }}>
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingRight: 40 }}>
                    <div style={{ display: 'flex', fontSize: 40, letterSpacing: 2 }}>
                        GAME<span style={{ color: '#c4b5fd' }}>9K</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        {link?.kind === 'CHALLENGE' ? (
                            <div style={{ display: 'flex', fontSize: 34, color: '#ddd6fe' }}>{`${link.nickname ?? 'Bạn của bạn'} thách bạn`}</div>
                        ) : null}
                        <div style={{ display: 'flex', fontSize: copy.gameTitle && copy.gameTitle.length > 24 ? 52 : 64, lineHeight: 1.1, marginTop: 8 }}>
                            {copy.gameTitle ?? 'Hơn 400 game chọn lọc'}
                        </div>
                        {score ? (
                            <div style={{ display: 'flex', alignItems: 'baseline', marginTop: 24 }}>
                                <span style={{ fontSize: 120, lineHeight: 1 }}>{score}</span>
                                <span style={{ fontSize: 40, marginLeft: 16, color: '#ddd6fe' }}>điểm</span>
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
