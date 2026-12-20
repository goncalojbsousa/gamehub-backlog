import { ImageResponse } from 'next/og';
import { loadFont } from '@/src/lib/og/assets';
import { CHAPTERS } from '@/src/lib/love-season/campaign';
import { SEASON_TITLE, type SeasonCard } from '@/src/lib/love-season/copy';

/**
 * "Đêm Giáng Sinh" · the picture of a chapter card (1200×630): three lamps, the shared chapter's
 * lamp lit, its message in plain words (never a quotation, luật A6). Drawn, no photo to fetch.
 */
export async function seasonImage(card: SeasonCard, size: { width: number; height: number }) {
    const text = `GAME9K ${card.headline} ${SEASON_TITLE} ${card.line} Chặng 23/12 – 10/01 · game9k 0123456789“”`;
    const font = await loadFont(text);
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    background: 'linear-gradient(135deg, #1e1b4b 0%, #3b2a6b 55%, #7c2d12 100%)',
                    color: 'white',
                    fontFamily: font ? 'Vietnam' : 'sans-serif',
                    padding: 56,
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingRight: 28 }}>
                    <div style={{ display: 'flex', fontSize: 40, letterSpacing: 2 }}>
                        GAME<span style={{ color: '#fcd34d' }}>9K</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', fontSize: 30, color: '#fde68a' }}>{SEASON_TITLE}</div>
                        <div style={{ display: 'flex', fontSize: card.headline.length > 36 ? 48 : 56, lineHeight: 1.12, marginTop: 10 }}>{card.headline}</div>
                        <div style={{ display: 'flex', fontSize: 32, marginTop: 24, color: '#fef3c7', fontStyle: 'italic' }}>{`“${card.line}”`}</div>
                    </div>
                    <div style={{ display: 'flex', fontSize: 26, color: '#fef3c7' }}>23/12 – 10/01 · game9k</div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 380 }}>
                    {CHAPTERS.map((c) => {
                        const lit = c.n === card.chapter;
                        return (
                            <div
                                key={c.n}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    width: 104,
                                    height: 104,
                                    margin: 8,
                                    borderRadius: 52,
                                    fontSize: 52,
                                    background: lit ? 'rgba(251,191,36,0.35)' : 'rgba(255,255,255,0.06)',
                                    border: lit ? '4px solid #fbbf24' : '2px dashed rgba(255,255,255,0.3)',
                                    opacity: lit ? 1 : 0.45,
                                }}
                            >
                                {c.icon}
                            </div>
                        );
                    })}
                </div>
            </div>
        ),
        { ...size, fonts: font ? [{ name: 'Vietnam', data: font, style: 'normal' }] : [] }
    );
}
