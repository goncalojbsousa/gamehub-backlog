import { ImageResponse } from 'next/og';
import { loadFont } from '@/src/lib/og/assets';
import { JOURNEY_MOTTO, type JourneyCard } from '@/src/lib/share/journey';
import { STAGES } from '@/src/lib/journey/stages';
import { STAGE_COLORS } from '@/src/components/journey/hub/model';

/**
 * H1 · J3: the picture of a stage card (1200×630): the planet just collected, who collected it,
 * "chặng n/10" with the ten stops, and the motto. Drawn, no photo to fetch.
 */
export async function journeyImage(card: JourneyCard, size: { width: number; height: number }) {
    const [a, b, c] = STAGE_COLORS[card.stageId];
    const text = `GAME9K ${card.headline} chặng ${card.stage}/10 ${JOURNEY_MOTTO} Chơi ngay, bắt đầu từ Trái Đất 0123456789·`;
    const font = await loadFont(text);
    return new ImageResponse(
        (
            <div
                style={{
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    background: 'radial-gradient(circle at 75% 45%, #1e3a8a 0%, #0b1026 55%, #050816 100%)',
                    color: 'white',
                    fontFamily: font ? 'Vietnam' : 'sans-serif',
                    padding: 56,
                }}
            >
                <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, paddingRight: 32 }}>
                    <div style={{ display: 'flex', fontSize: 40, letterSpacing: 2 }}>
                        GAME<span style={{ color: '#93c5fd' }}>9K</span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', fontSize: card.headline.length > 40 ? 50 : 60, lineHeight: 1.12 }}>{card.headline}</div>
                        <div style={{ display: 'flex', alignItems: 'center', marginTop: 28 }}>
                            <span style={{ fontSize: 34, color: '#fde68a', marginRight: 24 }}>{`chặng ${card.stage}/10`}</span>
                            {STAGES.map((s) => (
                                <span
                                    key={s.id}
                                    style={{
                                        width: 22,
                                        height: 22,
                                        borderRadius: 11,
                                        marginRight: 10,
                                        background: s.n <= card.stage ? '#fde68a' : 'rgba(255,255,255,0.18)',
                                    }}
                                />
                            ))}
                        </div>
                        <div style={{ display: 'flex', fontSize: 32, marginTop: 28, color: '#c7d2fe', fontStyle: 'italic' }}>{`“${JOURNEY_MOTTO}”`}</div>
                    </div>
                    <div style={{ display: 'flex', fontSize: 30, color: '#e0e7ff' }}>Chơi ngay, bắt đầu từ Trái Đất</div>
                </div>
                <div
                    style={{
                        alignSelf: 'center',
                        width: 400,
                        height: 400,
                        borderRadius: 200,
                        display: 'flex',
                        background: `radial-gradient(circle at 32% 30%, ${a} 0%, ${b} 55%, ${c} 100%)`,
                        boxShadow: `0 0 90px ${b}`,
                    }}
                />
            </div>
        ),
        { ...size, fonts: font ? [{ name: 'Vietnam', data: font, weight: 700, style: 'normal' }] : undefined }
    );
}
